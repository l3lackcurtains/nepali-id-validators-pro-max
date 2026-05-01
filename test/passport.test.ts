import { describe, expect, it } from "vitest";
import {
  formatPassport,
  isValidPassport,
  parsePassport,
} from "../src/index.js";

describe("isValidPassport", () => {
  it("accepts MRP format (1 letter + 7 digits)", () => {
    expect(isValidPassport("M1234567")).toBe(true);
    expect(isValidPassport("N1234567")).toBe(true);
    expect(isValidPassport("p1234567")).toBe(true); // case-normalised
  });

  it("accepts e-passport format (PA + 7 digits)", () => {
    expect(isValidPassport("PA1234567")).toBe(true);
    expect(isValidPassport("pa1234567")).toBe(true);
  });

  it("accepts Devanagari digits", () => {
    expect(isValidPassport("M१२३४५६७")).toBe(true);
    expect(isValidPassport("PA१२३४५६७")).toBe(true);
  });

  it("rejects too short / too long", () => {
    expect(isValidPassport("M12345")).toBe(false);
    expect(isValidPassport("M12345678")).toBe(false);
    expect(isValidPassport("PA123456")).toBe(false);
  });

  it("rejects digits-only", () => {
    expect(isValidPassport("12345678")).toBe(false);
  });

  it("rejects empty / non-string", () => {
    expect(isValidPassport("")).toBe(false);
    expect(isValidPassport(null)).toBe(false);
  });
});

describe("parsePassport", () => {
  it("classifies MRP", () => {
    const r = parsePassport("M1234567");
    expect(r?.type).toBe("MRP");
    expect(r?.prefix).toBe("M");
    expect(r?.sequence).toBe("1234567");
    expect(r?.canonical).toBe("M1234567");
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
});
