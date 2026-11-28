/**
 * Passport number format validation.
 *
 * Nepal Department of Passport has issued several passport book formats over
 * the years. The exact numbering rules are not publicly documented, so this
 * validator uses a permissive shape derived from observed samples and ICAO
 * 9303:
 *
 *  - **MRP (Machine-Readable Passport):** 0 or 1 uppercase letter + 7-8 digits.
 *    Examples: `M1234567`, `N12345678`, `11936491` (legacy all-numeric).
 *  - **e-passport (post-2021 biometric):** 2 uppercase letters + 6-8 digits.
 *    The widely-cited `PA` prefix is unverified; any 2-letter prefix is
 *    accepted to cover undocumented variants.
 *
 * ICAO 9303 gives the document number 9 characters; the MRP shapes above
 * stay inside that budget, while the 2-letter e-passport shape can reach 10
 * characters. That extra length is accepted on purpose — being lenient here
 * costs little, whereas rejecting a real passport number costs a customer.
 *
 * Devanagari and full-width digits and lowercase letters are normalised on
 * input; whitespace is stripped.
 *
 * @example
 * isValidPassport("M1234567");    // true (MRP, letter + 7 digits)
 * isValidPassport("11936491");    // true (MRP, all-numeric 8 digits)
 * isValidPassport("PA1234567");   // true (e-passport)
 * isValidPassport("AB123456");    // true (e-passport, any 2-letter prefix)
 * isValidPassport("M12345");      // false (too short)
 * isValidPassport("123456789");   // false (overlaps with PAN; pass as PAN instead)
 *
 * parsePassport("PA1234567");
 * // { type: "e-passport", prefix: "PA", sequence: "1234567", canonical: "PA1234567", raw: "PA1234567" }
 */

import { asciifyDigits } from "./digits.js";
import type { PassportDetails } from "./types.js";

const EPASSPORT_RE = /^([A-Z]{2})(\d{6,8})$/;
const MRP_LETTER_RE = /^([A-Z])(\d{7,8})$/;
const MRP_NUMERIC_RE = /^(\d{7,8})$/;

/** True if `input` looks like a Nepal MRP or e-passport number. */
export function isValidPassport(input: unknown): boolean {
  return parsePassport(input) !== null;
}

/** Parse a passport string; returns `null` on bad format. */
export function parsePassport(input: unknown): PassportDetails | null {
  if (typeof input !== "string") return null;
  const cleaned = asciifyDigits(input.trim()).replace(/\s+/g, "").toUpperCase();
  if (cleaned.length === 0) return null;

  // Try e-passport first (2-letter prefix is more specific than 1-letter MRP).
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
  const mrp = MRP_LETTER_RE.exec(cleaned);
  if (mrp) {
    return {
      raw: input,
      canonical: cleaned,
      type: "MRP",
      prefix: mrp[1]!,
      sequence: mrp[2]!,
    };
  }
  const numeric = MRP_NUMERIC_RE.exec(cleaned);
  if (numeric) {
    return {
      raw: input,
      canonical: cleaned,
      type: "MRP",
      prefix: "",
      sequence: numeric[1]!,
    };
  }
  return null;
}

/** Canonical form (uppercase, no whitespace, ASCII digits). */
export function formatPassport(details: PassportDetails): string {
  return `${details.prefix}${details.sequence}`;
}
