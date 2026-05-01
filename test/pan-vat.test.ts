import { describe, expect, it } from "vitest";
import {
  formatPAN,
  formatVAT,
  isValidPAN,
  isValidVAT,
  parsePAN,
  parseVAT,
} from "../src/index.js";

describe("isValidPAN", () => {
  it("accepts 9 digits", () => {
    expect(isValidPAN("301234567")).toBe(true);
    expect(isValidPAN("000000001")).toBe(true);
  });

  it("accepts Devanagari digits", () => {
    expect(isValidPAN("३०१२३४५६७")).toBe(true);
  });

  it("rejects wrong length", () => {
    expect(isValidPAN("12345678")).toBe(false);   // 8 digits
    expect(isValidPAN("1234567890")).toBe(false); // 10 digits
  });

  it("rejects non-digit characters", () => {
    expect(isValidPAN("30123456a")).toBe(false);
    expect(isValidPAN("PA1234567")).toBe(false);
  });

  it("rejects empty / non-string", () => {
    expect(isValidPAN("")).toBe(false);
    expect(isValidPAN(null)).toBe(false);
    expect(isValidPAN(undefined)).toBe(false);
  });
});

describe("VAT (alias of PAN)", () => {
  it("isValidVAT mirrors isValidPAN", () => {
    expect(isValidVAT("301234567")).toBe(true);
    expect(isValidVAT("12345")).toBe(false);
    expect(isValidVAT === isValidPAN).toBe(true);
  });

  it("parseVAT mirrors parsePAN", () => {
    expect(parseVAT("301234567")?.digits).toBe("301234567");
    expect(parseVAT === parsePAN).toBe(true);
  });

  it("formatVAT mirrors formatPAN", () => {
    const r = parseVAT("३०१२३४५६७")!;
    expect(formatVAT(r)).toBe("301234567");
    expect(formatVAT === formatPAN).toBe(true);
  });
});

describe("parsePAN", () => {
  it("normalises Devanagari digits to ASCII", () => {
    expect(parsePAN("३०१२३४५६७")?.digits).toBe("301234567");
  });

  it("returns raw alongside normalised digits", () => {
    const r = parsePAN("301234567")!;
    expect(r.raw).toBe("301234567");
    expect(r.digits).toBe("301234567");
  });

  it("returns null on rejection", () => {
    expect(parsePAN("hello")).toBeNull();
  });
});
