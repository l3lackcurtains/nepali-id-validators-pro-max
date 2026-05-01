/**
 * Passport number format validation.
 *
 * Nepal Department of Passport issues two formats:
 *  - **MRP (Machine-Readable Passport):** 1 letter prefix + 7 digits, e.g. `M1234567`.
 *    The letter is one of A-Z, but in practice almost always M, N, P, etc.
 *  - **e-passport (post-2021):** `PA` prefix + 7 digits, e.g. `PA1234567`.
 *
 * Both formats pad to a total of 8 / 9 chars. Devanagari digits are
 * normalised on input. Letter case is normalised to uppercase.
 *
 * @example
 * isValidPassport("M1234567");    // true (MRP)
 * isValidPassport("PA1234567");   // true (e-passport)
 * isValidPassport("12345678");    // false (no letter prefix)
 * isValidPassport("M12345");      // false (too short)
 *
 * parsePassport("PA1234567");
 * // { type: "e-passport", prefix: "PA", sequence: "1234567", canonical: "PA1234567", raw: "PA1234567" }
 */

import { asciifyDigits } from "./digits.js";
import type { PassportDetails } from "./types.js";

const MRP_RE = /^([A-Z])(\d{7})$/;
const EPASSPORT_RE = /^(PA)(\d{7})$/;

/** True if `input` looks like a Nepal MRP or e-passport number. */
export function isValidPassport(input: unknown): boolean {
  return parsePassport(input) !== null;
}

/** Parse a passport string; returns `null` on bad format. */
export function parsePassport(input: unknown): PassportDetails | null {
  if (typeof input !== "string") return null;
  const cleaned = asciifyDigits(input.trim()).replace(/\s+/g, "").toUpperCase();
  if (cleaned.length === 0) return null;

  // Try e-passport first (longer prefix wins).
  const epm = EPASSPORT_RE.exec(cleaned);
  if (epm) {
    return {
      raw: input,
      canonical: cleaned,
      type: "e-passport",
      prefix: epm[1]!,
      sequence: epm[2]!,
    };
  }
  const mrp = MRP_RE.exec(cleaned);
  if (mrp) {
    return {
      raw: input,
      canonical: cleaned,
      type: "MRP",
      prefix: mrp[1]!,
      sequence: mrp[2]!,
    };
  }
  return null;
}

/** Canonical form (uppercase, no whitespace, ASCII digits). */
export function formatPassport(details: PassportDetails): string {
  return `${details.prefix}${details.sequence}`;
}
