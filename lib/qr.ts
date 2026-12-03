/**
 * Minimal QR code generator — byte mode, EC level L, versions 1-10.
 *
 * Written out rather than added as a dependency: it sits on the TOTP
 * enrolment screen, and an authentication dependency is a supply-chain
 * risk in itself. Same reasoning as `lib/totp.ts`.
 */

// --- Tables from the QR spec (ISO 18004) ---

/** Total codewords, EC codewords per block, number of blocks — EC level L, versions 1-10. */
const VERSION_TABLE: { total: number; ecPerBlock: number; blocks: number }[] = [
  /* v1  */ { total: 26, ecPerBlock: 7, blocks: 1 },
  /* v2  */ { total: 44, ecPerBlock: 10, blocks: 1 },
  /* v3  */ { total: 70, ecPerBlock: 15, blocks: 1 },
  /* v4  */ { total: 100, ecPerBlock: 20, blocks: 1 },
  /* v5  */ { total: 134, ecPerBlock: 26, blocks: 1 },
  /* v6  */ { total: 172, ecPerBlock: 18, blocks: 2 },
  /* v7  */ { total: 196, ecPerBlock: 20, blocks: 2 },
  /* v8  */ { total: 242, ecPerBlock: 24, blocks: 2 },
  /* v9  */ { total: 292, ecPerBlock: 30, blocks: 2 },
  /* v10 */ { total: 346, ecPerBlock: 18, blocks: 4 },
];

/** Alignment pattern centre coordinates per version (none for v1). */
const ALIGNMENT_POSITIONS: number[][] = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 52],
];

// --- Galois Field GF(2^8) arithmetic, primitive polynomial 0x11d ---

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x = (x << 1) ^ (x >= 128 ? 0x11d : 0);
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
}

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let g = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(g.length + 1);
    for (let j = 0; j < g.length; j++) {
      next[j] ^= gfMul(g[j], GF_EXP[i]);
      next[j + 1] ^= g[j];
    }
    g = next;
  }
  return g;
}

function rsEncode(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const result = new Uint8Array(ecCount);
  for (const b of data) {
    const lead = b ^ result[0];
    result.copyWithin(0, 1);
    result[ecCount - 1] = 0;
    for (let j = 0; j < ecCount; j++) result[j] ^= gfMul(gen[ecCount - 1 - j], lead);
  }
  return result;
}

// --- Encoding ---

function pickVersion(dataBytes: number): number {
  for (let v = 0; v < VERSION_TABLE.length; v++) {
    const { total, ecPerBlock, blocks } = VERSION_TABLE[v];
    const dataCapacity = total - ecPerBlock * blocks;
    // 4 bits mode + char count bits (8 for v1-9, 16 for v10) + data + terminator, in codewords
    const charCountBits = v < 9 ? 8 : 16;
    const overhead = Math.ceil((4 + charCountBits) / 8);
    if (dataBytes + overhead <= dataCapacity) return v + 1;
  }
  throw new Error(`Data too long for QR versions 1-10 (${dataBytes} bytes)`);
}

function encodeData(data: Uint8Array, version: number): Uint8Array {
  const vt = VERSION_TABLE[version - 1];
  const dataCapacity = vt.total - vt.ecPerBlock * vt.blocks;
  const charCountBits = version < 10 ? 8 : 16;

  const bits: number[] = [];
  const push = (val: number, count: number) => {
    for (let i = count - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  // Mode indicator: byte (0100)
  push(0b0100, 4);
  push(data.length, charCountBits);
  for (const b of data) push(b, 8);
  // Terminator (up to 4 zero bits)
  const terminatorBits = Math.min(4, dataCapacity * 8 - bits.length);
  push(0, terminatorBits);
  // Pad to byte boundary
  while (bits.length % 8 !== 0) bits.push(0);
  // Pad codewords
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (bits.length < dataCapacity * 8) {
    push(padBytes[padIdx], 8);
    padIdx ^= 1;
  }

  const codewords = new Uint8Array(dataCapacity);
  for (let i = 0; i < dataCapacity; i++) {
    let byte = 0;
    for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i * 8 + b];
    codewords[i] = byte;
  }
  return codewords;
}

function interleaveBlocks(dataCodewords: Uint8Array, version: number): Uint8Array {
  const vt = VERSION_TABLE[version - 1];
  const { blocks, ecPerBlock, total } = vt;
  const dataCapacity = total - ecPerBlock * blocks;
  const baseBlockSize = Math.floor(dataCapacity / blocks);
  const longBlocks = dataCapacity - baseBlockSize * blocks;

  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;
  for (let b = 0; b < blocks; b++) {
    const size = baseBlockSize + (b >= blocks - longBlocks ? 1 : 0);
    const block = dataCodewords.slice(offset, offset + size);
    dataBlocks.push(block);
    ecBlocks.push(rsEncode(block, ecPerBlock));
    offset += size;
  }

  const result = new Uint8Array(total);
  let idx = 0;
  const maxDataLen = baseBlockSize + (longBlocks > 0 ? 1 : 0);
  for (let i = 0; i < maxDataLen; i++) {
    for (const block of dataBlocks) {
      if (i < block.length) result[idx++] = block[i];
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (const block of ecBlocks) result[idx++] = block[i];
  }
  return result;
}

// --- Matrix construction ---

type Grid = (0 | 1)[];

function moduleCount(version: number): number {
  return 17 + version * 4;
}

function makeMatrix(version: number): { modules: Grid; reserved: Grid } {
  const n = moduleCount(version);
  const modules: Grid = new Array(n * n).fill(0);
  const reserved: Grid = new Array(n * n).fill(0);

  const set = (r: number, c: number, val: 0 | 1) => {
    modules[r * n + c] = val;
    reserved[r * n + c] = 1;
  };

  // Finder patterns (3 corners)
  const finderPattern = (row: number, col: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = row + dr, c = col + dc;
        if (r < 0 || r >= n || c < 0 || c >= n) continue;
        const inOuter = dr === -1 || dr === 7 || dc === -1 || dc === 7;
        const inRing = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        set(r, c, (inRing || inInner) && !inOuter ? 1 : 0);
      }
    }
  };
  finderPattern(0, 0);
  finderPattern(0, n - 7);
  finderPattern(n - 7, 0);

  // Alignment patterns
  const positions = ALIGNMENT_POSITIONS[version - 1];
  for (const row of positions) {
    for (const col of positions) {
      if (reserved[row * n + col]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const v: 0 | 1 = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0) ? 1 : 0;
          set(row + dr, col + dc, v);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < n - 8; i++) {
    const v: 0 | 1 = i % 2 === 0 ? 1 : 0;
    if (!reserved[6 * n + i]) set(6, i, v);
    if (!reserved[i * n + 6]) set(i, 6, v);
  }

  // Dark module
  set(n - 8, 8, 1);

  // Reserve format info areas (filled later)
  for (let i = 0; i < 8; i++) {
    if (!reserved[8 * n + i]) { reserved[8 * n + i] = 1; }
    if (!reserved[i * n + 8]) { reserved[i * n + 8] = 1; }
    if (!reserved[8 * n + (n - 1 - i)]) { reserved[8 * n + (n - 1 - i)] = 1; }
    if (!reserved[(n - 1 - i) * n + 8]) { reserved[(n - 1 - i) * n + 8] = 1; }
  }
  if (!reserved[8 * n + 8]) reserved[8 * n + 8] = 1;

  // Reserve version info areas (version >= 7)
  if (version >= 7) {
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 3; j++) {
        reserved[i * n + (n - 11 + j)] = 1;
        reserved[(n - 11 + j) * n + i] = 1;
      }
    }
  }

  return { modules, reserved };
}

function placeData(modules: Grid, reserved: Grid, codewords: Uint8Array, n: number): void {
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let col = n - 1;
  while (col >= 0) {
    if (col === 6) col--;
    for (let row = 0; row < n; row++) {
      for (let c = 0; c < 2; c++) {
        const actualCol = col - c;
        const isUpward = !((n - 1 - col) >> 1 & 1);
        const actualRow = isUpward ? n - 1 - row : row;
        const idx = actualRow * n + actualCol;
        if (reserved[idx]) continue;
        if (bitIdx < totalBits) {
          modules[idx] = ((codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) as 0 | 1;
          bitIdx++;
        }
      }
    }
    col -= 2;
  }
}

// --- Masking ---

type MaskFn = (row: number, col: number) => boolean;

const MASK_FNS: MaskFn[] = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function applyMask(modules: Grid, reserved: Grid, n: number, maskIdx: number): Grid {
  const result = modules.slice() as Grid;
  const fn = MASK_FNS[maskIdx];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!reserved[r * n + c] && fn(r, c)) {
        result[r * n + c] ^= 1;
      }
    }
  }
  return result;
}

function penaltyScore(modules: Grid, n: number): number {
  let score = 0;

  // Rule 1: runs of same colour >=5
  for (let r = 0; r < n; r++) {
    let run = 1;
    for (let c = 1; c < n; c++) {
      if (modules[r * n + c] === modules[r * n + c - 1]) { run++; }
      else { if (run >= 5) score += run - 2; run = 1; }
    }
    if (run >= 5) score += run - 2;
  }
  for (let c = 0; c < n; c++) {
    let run = 1;
    for (let r = 1; r < n; r++) {
      if (modules[r * n + c] === modules[(r - 1) * n + c]) { run++; }
      else { if (run >= 5) score += run - 2; run = 1; }
    }
    if (run >= 5) score += run - 2;
  }

  // Rule 2: 2x2 blocks of same colour
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = modules[r * n + c];
      if (v === modules[r * n + c + 1] && v === modules[(r + 1) * n + c] && v === modules[(r + 1) * n + c + 1]) {
        score += 3;
      }
    }
  }

  // Rule 3: finder-like patterns (1011101)
  const pattern1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
  const pattern2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c <= n - 11; c++) {
      let match1 = true, match2 = true;
      for (let i = 0; i < 11; i++) {
        if (modules[r * n + c + i] !== pattern1[i]) match1 = false;
        if (modules[r * n + c + i] !== pattern2[i]) match2 = false;
      }
      if (match1) score += 40;
      if (match2) score += 40;
    }
  }
  for (let c = 0; c < n; c++) {
    for (let r = 0; r <= n - 11; r++) {
      let match1 = true, match2 = true;
      for (let i = 0; i < 11; i++) {
        if (modules[(r + i) * n + c] !== pattern1[i]) match1 = false;
        if (modules[(r + i) * n + c] !== pattern2[i]) match2 = false;
      }
      if (match1) score += 40;
      if (match2) score += 40;
    }
  }

  // Rule 4: proportion of dark modules
  let dark = 0;
  for (let i = 0; i < n * n; i++) if (modules[i]) dark++;
  const pct = (dark * 100) / (n * n);
  const prev5 = Math.floor(pct / 5) * 5;
  const next5 = prev5 + 5;
  score += Math.min(Math.abs(prev5 - 50) / 5, Math.abs(next5 - 50) / 5) * 10;

  return score;
}

// --- Format and version info ---

const FORMAT_MASK = 0b101010000010010;

function formatInfoBits(maskIdx: number): number {
  // EC level L = 01, mask pattern 3 bits
  const data = (0b01 << 3) | maskIdx;
  let bits = data << 10;
  // BCH(15,5) with generator 0b10100110111
  const gen = 0b10100110111;
  for (let i = 14; i >= 10; i--) {
    if (bits & (1 << i)) bits ^= gen << (i - 10);
  }
  return ((data << 10) | bits) ^ FORMAT_MASK;
}

function writeFormatInfo(modules: Grid, n: number, maskIdx: number): void {
  const bits = formatInfoBits(maskIdx);

  // Around top-left finder
  const positions1: [number, number][] = [
    [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
    [7, 8], [8, 8], [8, 7], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  ];
  for (let i = 0; i < 15; i++) {
    const [r, c] = positions1[i];
    modules[r * n + c] = ((bits >> i) & 1) as 0 | 1;
  }

  // Around top-right and bottom-left finders
  const positions2: [number, number][] = [
    [8, n - 1], [8, n - 2], [8, n - 3], [8, n - 4], [8, n - 5], [8, n - 6], [8, n - 7], [8, n - 8],
    [n - 7, 8], [n - 6, 8], [n - 5, 8], [n - 4, 8], [n - 3, 8], [n - 2, 8], [n - 1, 8],
  ];
  for (let i = 0; i < 15; i++) {
    const [r, c] = positions2[i];
    modules[r * n + c] = ((bits >> i) & 1) as 0 | 1;
  }
}

const VERSION_INFO_POLY = 0b1111100100101;

function writeVersionInfo(modules: Grid, n: number, version: number): void {
  if (version < 7) return;
  let bits = version << 12;
  let rem = bits;
  for (let i = 17; i >= 12; i--) {
    if (rem & (1 << i)) rem ^= VERSION_INFO_POLY << (i - 12);
  }
  bits = (version << 12) | rem;

  for (let i = 0; i < 18; i++) {
    const bit = ((bits >> i) & 1) as 0 | 1;
    const r = Math.floor(i / 3);
    const c = n - 11 + (i % 3);
    modules[r * n + c] = bit;
    modules[c * n + r] = bit;
  }
}

// --- Public API ---

export function qrCodeSvg(data: string, moduleSize = 4): string {
  const bytes = new TextEncoder().encode(data);
  const version = pickVersion(bytes.length);
  const n = moduleCount(version);
  const dataCodewords = encodeData(bytes, version);
  const allCodewords = interleaveBlocks(dataCodewords, version);
  const { modules: baseModules, reserved } = makeMatrix(version);
  placeData(baseModules, reserved, allCodewords, n);

  let bestMask = 0;
  let bestScore = Infinity;
  for (let m = 0; m < 8; m++) {
    const candidate = applyMask(baseModules, reserved, n, m);
    writeFormatInfo(candidate, n, m);
    writeVersionInfo(candidate, n, version);
    const score = penaltyScore(candidate, n);
    if (score < bestScore) { bestScore = score; bestMask = m; }
  }

  const final = applyMask(baseModules, reserved, n, bestMask);
  writeFormatInfo(final, n, bestMask);
  writeVersionInfo(final, n, version);

  const quiet = 4;
  const size = (n + quiet * 2) * moduleSize;
  const rects: string[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (final[r * n + c]) {
        rects.push(`<rect x="${(c + quiet) * moduleSize}" y="${(r + quiet) * moduleSize}" width="${moduleSize}" height="${moduleSize}"/>`);
      }
    }
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">`,
    `<rect width="${size}" height="${size}" fill="#fff"/>`,
    `<g fill="#000">`,
    ...rects,
    `</g>`,
    `</svg>`,
  ].join("");
}
