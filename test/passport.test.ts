import { describe, expect, it } from "vitest";
import {
  formatPassport,
  isValidPassport,
  parsePassport,
} from "../src/index.js";

describe("isValidPassport", () => {
  it("accepts MRP letter format (1 letter + 7 digits)", () => {
    expect(isValidPassport("M1234567")).toBe(true);
    expect(isValidPassport("N1234567")).toBe(true);
    expect(isValidPassport("p1234567")).toBe(true); // case-normalised
  });

  it("accepts MRP letter format (1 letter + 8 digits)", () => {
    expect(isValidPassport("M12345678")).toBe(true);
  });

  it("accepts all-numeric MRP (7-8 digits)", () => {
    expect(isValidPassport("11936491")).toBe(true);  // 8 digits — observed sample
    expect(isValidPassport("1234567")).toBe(true);   // 7 digits
  });

  it("accepts e-passport format (2 letters + 6-8 digits)", () => {
    expect(isValidPassport("PA1234567")).toBe(true);
    expect(isValidPassport("pa1234567")).toBe(true);
    expect(isValidPassport("AB123456")).toBe(true);
    expect(isValidPassport("PA12345678")).toBe(true);
  });

  it("accepts Devanagari digits", () => {
    expect(isValidPassport("M१२३४५६७")).toBe(true);
    expect(isValidPassport("PA१२३४५६७")).toBe(true);
  });

  it("rejects too short / too long", () => {
    expect(isValidPassport("M12345")).toBe(false);
    expect(isValidPassport("M123456789")).toBe(false);
    expect(isValidPassport("PA12345")).toBe(false);
    expect(isValidPassport("PA123456789")).toBe(false);
  });

  it("rejects shapes that overlap PAN/NID", () => {
    expect(isValidPassport("123456789")).toBe(false);   // 9 digits → reserved for PAN
    expect(isValidPassport("1234567890")).toBe(false);  // 10 digits → reserved for NID
  });

  it("rejects empty / non-string", () => {
    expect(isValidPassport("")).toBe(false);
    expect(isValidPassport(null)).toBe(false);
  });
});

describe("parsePassport", () => {
  it("classifies MRP (letter prefix)", () => {
    const r = parsePassport("M1234567");
    expect(r?.type).toBe("MRP");
    expect(r?.prefix).toBe("M");
    expect(r?.sequence).toBe("1234567");
    expect(r?.canonical).toBe("M1234567");
  });

  it("classifies MRP (all-numeric)", () => {
    const r = parsePassport("11936491");
    expect(r?.type).toBe("MRP");
    expect(r?.prefix).toBe("");
    expect(r?.sequence).toBe("11936491");
  });

  it("classifies e-passport", () => {
    const r = parsePassport("PA1234567");
    expect(r?.type).toBe("e-passport");
    expect(r?.prefix).toBe("PA");
    expect(r?.sequence).toBe("1234567");
    expect(r?.canonical).toBe("PA1234567");
  });

  it("returns null on invalid", () => {
    expect(parsePassport("invalid")).toBeNull();
  });
});

describe("formatPassport", () => {
  it("uppercase no-space form", () => {
    const r = parsePassport("pa १२३४५६७")!;
    expect(formatPassport(r)).toBe("PA1234567");
  });

  it("all-numeric round-trip", () => {
    const r = parsePassport("11936491")!;
    expect(formatPassport(r)).toBe("11936491");
  });
});
