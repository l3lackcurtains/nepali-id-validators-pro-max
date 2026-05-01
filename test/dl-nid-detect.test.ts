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

  it("accepts slash separator", () => {
    expect(isValidDrivingLicense("3/12/34/123456")).toBe(true);
  });

  it("rejects too few groups", () => {
    expect(isValidDrivingLicense("1-12345")).toBe(false);
  });

  it("rejects sequence too short", () => {
    expect(isValidDrivingLicense("01-04-1234")).toBe(false);
  });

  it("rejects first group out of [1, 7] (post-2017 spec)", () => {
    expect(isValidDrivingLicense("12-04-12345678")).toBe(false);
    expect(isValidDrivingLicense("0-04-12345678")).toBe(false);
  });

  it("rejects non-numeric", () => {
    expect(isValidDrivingLicense("xyz")).toBe(false);
  });
});

describe("parseDrivingLicense", () => {
  it("extracts province code (always defined when accepted)", () => {
    expect(parseDrivingLicense("01-04-12345678")?.provinceCode).toBe(1);
    expect(parseDrivingLicense("3-12-34-12345678")?.provinceCode).toBe(3);
  });

  it("rejects when first group not in [1, 7]", () => {
    // 12 is a citizenship-style district code; DL spec requires province (1-7).
    expect(parseDrivingLicense("12-04-12345678")).toBeNull();
  });

  it("formatDrivingLicense joins canonical", () => {
    const r = parseDrivingLicense("3/12/34/12345678")!;
    expect(formatDrivingLicense(r)).toBe("3-12-34-12345678");
  });
});

describe("isValidNID", () => {
  it("accepts 11 digits", () => {
    expect(isValidNID("12345678912")).toBe(true);
  });

  it("accepts hyphen-grouped form", () => {
    expect(isValidNID("123-456-789-12")).toBe(true);
  });

  it("accepts space-separated", () => {
    expect(isValidNID("123 456 789 12")).toBe(true);
  });

  it("accepts Devanagari digits", () => {
    expect(isValidNID("१२३४५६७८९१२")).toBe(true);
  });

  it("rejects wrong length", () => {
    expect(isValidNID("123456")).toBe(false);
    expect(isValidNID("123456789012")).toBe(false);
  });

  it("rejects non-digit chars", () => {
    expect(isValidNID("123-abc-789-12")).toBe(false);
  });
});

describe("parseNID", () => {
  it("formats canonical XXX-XXX-XXX-XX", () => {
    const r = parseNID("12345678912");
    expect(r?.digits).toBe("12345678912");
    expect(r?.formatted).toBe("123-456-789-12");
  });

  it("returns null on bad format", () => {
    expect(parseNID("invalid")).toBeNull();
  });

  it("formatNID renders the XXX-XXX-XXX-XX form", () => {
    const r = parseNID("12345678912")!;
    expect(formatNID(r)).toBe("123-456-789-12");
  });
});

describe("detectIDType", () => {
  it("passport", () => {
    expect(detectIDType("M1234567")).toBe("passport");
    expect(detectIDType("PA1234567")).toBe("passport");
  });

  it("nid (11 digits)", () => {
    expect(detectIDType("12345678912")).toBe("nid");
    expect(detectIDType("123-456-789-12")).toBe("nid");
  });

  it("pan (9 digits)", () => {
    expect(detectIDType("301234567")).toBe("pan");
  });

  it("citizenship", () => {
    expect(detectIDType("12-01-78-12345")).toBe("citizenship");
  });

  it("driving license (first group is province 1-7)", () => {
    expect(detectIDType("01-04-12345678")).toBe("driving-license");
    expect(detectIDType("3-12-34-12345678")).toBe("driving-license");
  });

  it("citizenship wins over DL when first group > 7", () => {
    // 12 is too big to be a province → DL rejects → citizenship matches.
    expect(detectIDType("12-04-12345678")).toBe("citizenship");
  });

  it("returns null for garbage", () => {
    expect(detectIDType("xyz")).toBeNull();
    expect(detectIDType("")).toBeNull();
    expect(detectIDType(null)).toBeNull();
  });
});
