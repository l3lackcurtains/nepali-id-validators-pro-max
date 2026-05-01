import { describe, expect, it } from "vitest";
import {
  formatCitizenship,
  isValidCitizenship,
  parseCitizenship,
} from "../src/index.js";

describe("isValidCitizenship", () => {
  it("accepts canonical hyphenated form", () => {
    expect(isValidCitizenship("12-01-78-12345")).toBe(true);
    expect(isValidCitizenship("01-78-12345")).toBe(true); // 3 groups
    expect(isValidCitizenship("12-12345")).toBe(true);    // 2 groups
  });

  it("accepts slash separator", () => {
    expect(isValidCitizenship("12/01/78/12345")).toBe(true);
  });

  it("accepts space separator", () => {
    expect(isValidCitizenship("12 01 78 12345")).toBe(true);
  });

  it("accepts Devanagari digits", () => {
    expect(isValidCitizenship("१२-०१-७८-१२३४५")).toBe(true);
  });

  it("rejects non-numeric", () => {
    expect(isValidCitizenship("abc")).toBe(false);
    expect(isValidCitizenship("12-AB-78-12345")).toBe(false);
  });

  it("rejects district codes outside [1, 77]", () => {
    expect(isValidCitizenship("0-01-78-12345")).toBe(false);
    expect(isValidCitizenship("99-01-78-12345")).toBe(false);
  });

  it("rejects too few / too many groups", () => {
    expect(isValidCitizenship("12345")).toBe(false);            // 1 group
    expect(isValidCitizenship("1-2-3-4-5")).toBe(false);        // 5 groups
  });

  it("rejects empty / non-string input", () => {
    expect(isValidCitizenship("")).toBe(false);
    expect(isValidCitizenship(null)).toBe(false);
    expect(isValidCitizenship(123)).toBe(false);
  });
});

describe("parseCitizenship", () => {
  it("parses hyphen-separated", () => {
    const r = parseCitizenship("12-01-78-12345");
    expect(r).not.toBeNull();
    expect(r?.canonical).toBe("12-01-78-12345");
    expect(r?.groups).toEqual(["12", "01", "78", "12345"]);
    expect(r?.districtCode).toBe(12);
    expect(r?.sequence).toBe("12345");
  });

  it("normalises slash separator", () => {
    expect(parseCitizenship("12/01/78/12345")?.canonical).toBe("12-01-78-12345");
  });

  it("normalises Devanagari digits", () => {
    expect(parseCitizenship("१२-०१-७८-१२३४५")?.canonical).toBe("12-01-78-12345");
  });

  it("returns null on invalid", () => {
    expect(parseCitizenship("invalid")).toBeNull();
  });
});

describe("formatCitizenship", () => {
  it("renders canonical form", () => {
    const r = parseCitizenship("12/01/78/12345")!;
    expect(formatCitizenship(r)).toBe("12-01-78-12345");
  });
});
