import { describe, it, expect } from "vitest";
import { qrCodeSvg } from "@/lib/qr";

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
});
