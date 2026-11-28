import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  detectIDType,
  formatCitizenship,
  formatDrivingLicense,
  formatNID,
  formatPAN,
  formatPassport,
  isValidCitizenship,
  isValidDrivingLicense,
  isValidNID,
  isValidPAN,
  isValidPassport,
  parseCitizenship,
  parseDrivingLicense,
  parseNID,
  parsePAN,
  parsePassport,
} from "../src/index.js";

const SRC_DIR = fileURLToPath(new URL("../src/", import.meta.url));

function srcFile(name: string): string {
  return readFileSync(join(SRC_DIR, name), "utf8");
}

/* ------------------------------------------------------------------ *
 * 1. The @example blocks in src/** state exact expected values.     *
 *    These tests re-check every one of those claims against the      *
 *    running implementation, so a stale example can never ship again. *
 * ------------------------------------------------------------------ */

const CLAIM_RE =
  /^\s*\*\s*(isValid[A-Za-z]+|detectIDType)\((.*?)\);\s*\/\/\s*(true|false|"[^"]*")/;

interface ExampleClaim {
  readonly where: string;
  readonly fn: string;
  readonly arg: string;
  readonly expected: unknown;
}

function exampleClaims(): ExampleClaim[] {
  const claims: ExampleClaim[] = [];
  for (const file of readdirSync(SRC_DIR).filter((f) => f.endsWith(".ts"))) {
    const lines = srcFile(file).split(/\r?\n/);
    lines.forEach((line, index) => {
      const match = CLAIM_RE.exec(line);
      if (!match) return;
      const [, fn, arg, claim] = match;
      const expected =
        claim === "true" ? true : claim === "false" ? false : JSON.parse(claim);
      claims.push({
        where: `${file}:${index + 1}`,
        fn: fn!,
        arg: JSON.parse(arg!) as string,
        expected,
      });
    });
  }
  return claims;
}

const CLAIMS = exampleClaims();

describe("JSDoc @example claims match the implementation", () => {
  it("finds the documented examples", () => {
    expect(CLAIMS.length).toBeGreaterThan(20);
  });

  for (const claim of CLAIMS) {
    it(`${claim.where}: ${claim.fn}(${claim.arg}) === ${JSON.stringify(claim.expected)}`, () => {
      const fn = (
        {
          isValidCitizenship,
          isValidPAN,
          isValidPassport,
          isValidDrivingLicense,
          isValidNID,
          detectIDType,
        } as Record<string, (input: string) => unknown>
      )[claim.fn];
      expect(typeof fn).toBe("function");
      expect(fn!(claim.arg)).toEqual(claim.expected);
    });
  }
});

/* ------------------------------------------------------------------ *
 * 2. Stale prose claims that used to contradict the implementation   *
 *    must not come back.                                              *
 * ------------------------------------------------------------------ */

describe("module documentation claims stay accurate", () => {
  it("detect.ts describes NID as bare digits (no separators)", () => {
    expect(srcFile("detect.ts")).not.toContain("with optional separators");
    expect(srcFile("detect.ts")).toContain("10 bare digits");
  });

  it("digits.ts does not claim to collapse separator runs", () => {
    expect(srcFile("digits.ts")).not.toContain("collapse separator runs");
  });

  it("pan.ts states that only surrounding whitespace is tolerated", () => {
    expect(srcFile("pan.ts")).toContain("Surrounding whitespace");
    expect(srcFile("pan.ts")).not.toContain(
      "Accepts whitespace and Devanagari digits but rejects any non-digit char",
    );
  });

  it("passport.ts does not claim ICAO caps every shape at 9 characters", () => {
    expect(srcFile("passport.ts")).not.toContain(
      "which allows up to 9 alphanumeric characters total",
    );
  });

  it("index.ts does not claim a grouped NID is valid", () => {
    expect(srcFile("index.ts")).not.toMatch(
      /isValidNID\("123-456-789-12"\);[^\n]*\/\/\s*true/,
    );
  });
});

/* ------------------------------------------------------------------ *
 * 3. Full-width (U+FF10..U+FF19) digits are normalised to ASCII.    *
 * ------------------------------------------------------------------ */

describe("full-width digits are normalised", () => {
  it("accepts full-width digits in every validator", () => {
    expect(isValidPAN("３０１２３４５６７")).toBe(true);
    expect(isValidNID("１２３４５６７８９０")).toBe(true);
    expect(isValidCitizenship("１２-０１-７８-１２３４５")).toBe(true);
    expect(isValidDrivingLicense("１２-０４-１２３４５６７８")).toBe(true);
    expect(isValidPassport("PA１２３４５６７")).toBe(true);
  });

  it("canonicalises full-width digits to ASCII", () => {
    expect(parsePAN("３０１２３４５６７")?.digits).toBe("301234567");
    expect(parseNID("１２３４５６７８９０")?.digits).toBe("1234567890");
    expect(parseCitizenship("１２/０１/７８/１２３４５")?.canonical).toBe(
      "12-01-78-12345",
    );
    expect(parseDrivingLicense("１２/０４/１２３４５６７８")?.canonical).toBe(
      "12-04-12345678",
    );
    expect(parsePassport("PA１２３４５６７")?.canonical).toBe("PA1234567");
    expect(detectIDType("１２３４５６７８９０")).toBe("nid");
  });
});

/* ------------------------------------------------------------------ *
 * 4. Contracts that the module docs promise.                          *
 * ------------------------------------------------------------------ */

describe("documented contracts hold", () => {
  it("NID is bare 10 digits — separators are rejected", () => {
    expect(isValidNID("123-456-789-12")).toBe(false);
    expect(isValidNID("123 456 789 0")).toBe(false);
    expect(isValidNID("123/456/789/0")).toBe(false);
  });

  it("PAN is bare 9 digits — separators are rejected", () => {
    // "01-78-12345" strips to 9 digits but is a citizenship number.
    expect(isValidPAN("01-78-12345")).toBe(false);
    expect(isValidPAN("301 234 567")).toBe(false);
    expect(isValidPAN("301234567")).toBe(true);
  });

  it("validators never throw on hostile input", () => {
    const hostile: unknown[] = [
      null,
      undefined,
      0,
      NaN,
      Infinity,
      true,
      {},
      [],
      ["12-01-78-12345"],
      "",
      " ".repeat(1000),
      "9".repeat(100000),
      "9".repeat(50000) + "-".repeat(50000),
      "\u0000",
      "\u200D",
      "\uD800",
      "M1234567\u0000",
    ];
    for (const input of hostile) {
      expect(() => isValidCitizenship(input)).not.toThrow();
      expect(() => isValidPAN(input)).not.toThrow();
      expect(() => isValidPassport(input)).not.toThrow();
      expect(() => isValidDrivingLicense(input)).not.toThrow();
      expect(() => isValidNID(input)).not.toThrow();
      expect(() => detectIDType(input)).not.toThrow();
      expect(isValidCitizenship(input)).toBe(false);
    }
  });

  it("format → parse → format round trips are stable", () => {
    const cases = [
      "12/01/78/12345",
      "१२-०१-७८-१२३४५",
      "3/12/34/12345678",
      "३०१२३४५६७",
      "pa १२३४५६७",
      "11936491",
      "१२३४५६७८९०",
    ];
    for (const input of cases) {
      const cit = parseCitizenship(input);
      if (cit) {
        expect(formatCitizenship(cit)).toBe(cit.canonical);
        expect(parseCitizenship(formatCitizenship(cit))?.canonical).toBe(
          cit.canonical,
        );
      }
      const dl = parseDrivingLicense(input);
      if (dl) {
        expect(formatDrivingLicense(dl)).toBe(dl.canonical);
        expect(parseDrivingLicense(formatDrivingLicense(dl))?.canonical).toBe(
          dl.canonical,
        );
      }
      const pan = parsePAN(input);
      if (pan) {
        expect(formatPAN(pan)).toBe(pan.digits);
        expect(parsePAN(formatPAN(pan))?.digits).toBe(pan.digits);
      }
      const nid = parseNID(input);
      if (nid) {
        expect(formatNID(nid)).toBe(nid.digits);
        expect(parseNID(formatNID(nid))?.digits).toBe(nid.digits);
      }
      const passport = parsePassport(input);
      if (passport) {
        expect(formatPassport(passport)).toBe(passport.canonical);
        expect(parsePassport(formatPassport(passport))?.canonical).toBe(
          passport.canonical,
        );
      }
    }
  });
});
