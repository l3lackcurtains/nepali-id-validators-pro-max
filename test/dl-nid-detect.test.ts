import { describe, expect, it } from "vitest";
import {
  detectIDType,
  formatDrivingLicense,
  formatNID,
  isValidDrivingLicense,
  isValidNID,
  parseDrivingLicense,
  parseNID,
} from "../src/index.js";

describe("isValidDrivingLicense", () => {
  it("accepts 3-group form", () => {
    expect(isValidDrivingLicense("01-04-12345678")).toBe(true);
  });

  it("accepts 4-group form", () => {
    expect(isValidDrivingLicense("03-12-34-12345678")).toBe(true);
  });

  it("accepts 2-group form (canonical XX-XXXXXXXX)", () => {
    expect(isValidDrivingLicense("01-12345678")).toBe(true);
  });

  it("accepts slash separator", () => {
    expect(isValidDrivingLicense("3/12/34/1234567")).toBe(true);
  });

  it("accepts district codes 8-77 (real licenses, not just provinces)", () => {
    expect(isValidDrivingLicense("12-04-12345678")).toBe(true); // district 12
    expect(isValidDrivingLicense("77-04-12345678")).toBe(true); // district 77
  });

  it("rejects too few groups", () => {
    expect(isValidDrivingLicense("12345")).toBe(false);
  });

  it("rejects sequence too short (< 7 digits)", () => {
    expect(isValidDrivingLicense("01-04-123456")).toBe(false);
  });

  it("rejects district code out of [1, 77]", () => {
    expect(isValidDrivingLicense("99-04-12345678")).toBe(false);
    expect(isValidDrivingLicense("0-04-12345678")).toBe(false);
  });

  it("rejects non-numeric", () => {
    expect(isValidDrivingLicense("xyz")).toBe(false);
  });
});

describe("parseDrivingLicense", () => {
  it("extracts district code", () => {
    expect(parseDrivingLicense("01-04-12345678")?.districtCode).toBe(1);
    expect(parseDrivingLicense("3-12-34-12345678")?.districtCode).toBe(3);
    expect(parseDrivingLicense("12-04-12345678")?.districtCode).toBe(12);
  });

  it("rejects when first group out of [1, 77]", () => {
    expect(parseDrivingLicense("99-04-12345678")).toBeNull();
  });

  it("formatDrivingLicense joins canonical", () => {
    const r = parseDrivingLicense("3/12/34/12345678")!;
    expect(formatDrivingLicense(r)).toBe("3-12-34-12345678");
  });
});

describe("isValidNID", () => {
  it("accepts bare 10 digits", () => {
    expect(isValidNID("1234567890")).toBe(true);
  });

  it("accepts Devanagari digits", () => {
    expect(isValidNID("१२३४५६७८९०")).toBe(true);
  });

  it("trims surrounding whitespace", () => {
    expect(isValidNID("  1234567890  ")).toBe(true);
  });

  it("rejects separator-grouped forms (no canonical exists)", () => {
    expect(isValidNID("123-456-789-12")).toBe(false);
    expect(isValidNID("123 456 789 0")).toBe(false);
    expect(isValidNID("123/456/789/0")).toBe(false);
  });

  it("rejects wrong length", () => {
    expect(isValidNID("123456")).toBe(false);
    expect(isValidNID("12345678901")).toBe(false); // 11 digits — old guess
  });

  it("rejects non-digit chars", () => {
    expect(isValidNID("123abc7890")).toBe(false);
  });
});

describe("parseNID", () => {
  it("returns ASCII digits", () => {
    expect(parseNID("1234567890")?.digits).toBe("1234567890");
  });

  it("normalises Devanagari to ASCII", () => {
    expect(parseNID("१२३४५६७८९०")?.digits).toBe("1234567890");
  });

  it("returns null on bad format", () => {
    expect(parseNID("invalid")).toBeNull();
  });

  it("formatNID renders bare digits", () => {
    const r = parseNID("1234567890")!;
    expect(formatNID(r)).toBe("1234567890");
  });
});

describe("detectIDType", () => {
  it("passport (letter prefix)", () => {
    expect(detectIDType("M1234567")).toBe("passport");
    expect(detectIDType("PA1234567")).toBe("passport");
  });

  it("passport (all-numeric MRP)", () => {
    expect(detectIDType("11936491")).toBe("passport");
  });

  it("nid (bare 10 digits)", () => {
    expect(detectIDType("1234567890")).toBe("nid");
  });

  it("pan (9 digits)", () => {
    expect(detectIDType("301234567")).toBe("pan");
  });

  it("driving license (last group ≥ 7 digits)", () => {
    expect(detectIDType("01-04-12345678")).toBe("driving-license");
    expect(detectIDType("3-12-34-12345678")).toBe("driving-license");
    expect(detectIDType("12-04-12345678")).toBe("driving-license"); // district 12, was citizenship before
  });

  it("citizenship (short last group falls through)", () => {
    expect(detectIDType("12-01-78-12345")).toBe("citizenship");
    expect(detectIDType("01-78-12345")).toBe("citizenship");
  });

  it("citizenship when first group > 77 — rejected entirely", () => {
    expect(detectIDType("99-04-12345")).toBeNull();
  });

  it("returns null for garbage", () => {
    expect(detectIDType("xyz")).toBeNull();
    expect(detectIDType("")).toBeNull();
    expect(detectIDType(null)).toBeNull();
  });
});
