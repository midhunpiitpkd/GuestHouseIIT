import { describe, it, expect } from "vitest";
import { qrCodeSvg } from "@/lib/qr";

/**
 * Parse the SVG's dark module positions back into a grid so we can inspect
 * the matrix that a scanner would see.
 */
function parseSvgToGrid(svg: string): { n: number; grid: boolean[][] } {
  const viewBoxMatch = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
  if (!viewBoxMatch) throw new Error("No viewBox");
  const rects = [...svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="\3"\/>/g)];
  const moduleSize = rects.length > 0 ? parseInt(rects[0][3]) : 4;
  const quiet = 4;
  const size = parseInt(viewBoxMatch[1]);
  const n = size / moduleSize - quiet * 2;
  const grid: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  for (const m of rects) {
    const c = parseInt(m[1]) / moduleSize - quiet;
    const r = parseInt(m[2]) / moduleSize - quiet;
    if (r >= 0 && r < n && c >= 0 && c < n) grid[r][c] = true;
  }
  return { n, grid };
}

function checkFinderAt(grid: boolean[][], startR: number, startC: number): boolean {
  // 7x7 finder: outer ring dark, then light ring, then 3x3 dark centre
  for (let dr = 0; dr < 7; dr++) {
    for (let dc = 0; dc < 7; dc++) {
      const r = startR + dr, c = startC + dc;
      const isOuter = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const isInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      const expected = isOuter || isInner;
      if (grid[r][c] !== expected) return false;
    }
  }
  return true;
}

describe("qrCodeSvg", () => {
  const sampleUri =
    "otpauth://totp/IIT%20Palakkad%20Guest%20House:admin%40iitpkd.ac.in?secret=JBSWY3DPEHPK3PXP&issuer=IIT+Palakkad+Guest+House&algorithm=SHA1&digits=6&period=30";

  it("returns a valid SVG element", () => {
    const svg = qrCodeSvg(sampleUri);
    expect(svg).toMatch(/^<svg /);
    expect(svg).toContain("</svg>");
    expect(svg).toContain("<rect");
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  });

  it("is deterministic", () => {
    const a = qrCodeSvg(sampleUri);
    const b = qrCodeSvg(sampleUri);
    expect(a).toBe(b);
  });

  it("produces different output for different input", () => {
    const a = qrCodeSvg("otpauth://totp/Test:a@b.com?secret=AAAA");
    const b = qrCodeSvg("otpauth://totp/Test:c@d.com?secret=BBBB");
    expect(a).not.toBe(b);
  });

  it("handles short strings (version 1)", () => {
    const svg = qrCodeSvg("HELLO");
    expect(svg).toMatch(/^<svg /);
  });

  it("handles longer strings up to version 10", () => {
    const long = "otpauth://totp/" + "A".repeat(130) + "?secret=JBSWY3DPEHPK3PXP";
    const svg = qrCodeSvg(long);
    expect(svg).toMatch(/^<svg /);
    expect(svg).toContain("<rect");
  });

  it("respects the moduleSize parameter", () => {
    const svg2 = qrCodeSvg("TEST", 2);
    const svg8 = qrCodeSvg("TEST", 8);
    expect(svg2.length).toBeLessThan(svg8.length);
    expect(svg2).toContain('width="2"');
    expect(svg8).toContain('width="8"');
  });

  it("throws for data too long", () => {
    expect(() => qrCodeSvg("A".repeat(300))).toThrow(/too long/);
  });

  it("places three finder patterns correctly", () => {
    const svg = qrCodeSvg("HELLO");
    const { n, grid } = parseSvgToGrid(svg);
    expect(checkFinderAt(grid, 0, 0)).toBe(true);
    expect(checkFinderAt(grid, 0, n - 7)).toBe(true);
    expect(checkFinderAt(grid, n - 7, 0)).toBe(true);
  });

  it("places the dark module", () => {
    const svg = qrCodeSvg("HELLO");
    const { n, grid } = parseSvgToGrid(svg);
    expect(grid[n - 8][8]).toBe(true);
  });

  it("generates a version-1 QR with the correct module count", () => {
    const svg = qrCodeSvg("HI");
    const { n } = parseSvgToGrid(svg);
    expect(n).toBe(21);
  });
});
