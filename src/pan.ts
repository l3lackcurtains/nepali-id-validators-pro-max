/**
 * PAN (Permanent Account Number) and VAT registration number format validation.
 *
 * Nepal IRD issues a 9-digit PAN. VAT-registered taxpayers use the **same
 * 9-digit number** as their VAT registration number — it's the same field
 * in IRD's internal model. This package exposes both `isValidPAN` and
 * `isValidVAT` for clarity at call sites; they both accept the same format.
 *
 * @example
 * isValidPAN("301234567");      // true
 * isValidPAN("3012345678");     // false (too long)
 * isValidPAN("30123456a");      // false (non-digit)
 * isValidPAN("३०१२३४५६७");        // true (Devanagari digits)
 *
 * parsePAN("301234567");        // { digits: "301234567", raw: ... }
 */

import { digitsOnly } from "./digits.js";
import type { PANDetails } from "./types.js";

const PAN_DIGIT_COUNT = 9;

/**
 * True if `input` is a valid 9-digit PAN.
 *
 * Accepts whitespace and Devanagari digits but rejects any non-digit
 * char in the resulting normalised form.
 */
export function isValidPAN(input: unknown): boolean {
  return parsePAN(input) !== null;
}

/** PAN and VAT share the format — `isValidVAT` is an alias of `isValidPAN`. */
export const isValidVAT = isValidPAN;

/** Parse a PAN string; returns `null` on bad format. */
export function parsePAN(input: unknown): PANDetails | null {
  if (typeof input !== "string") return null;
  // Reject if any non-digit, non-separator char would survive normalisation.
  // Compare digit count vs the canonicalised input minus separators.
  const stripped = input.replace(/[\s-/]/g, "");
  // Need exactly 9 chars after Devanagari→ASCII transliteration AND no other chars.
  const digits = digitsOnly(stripped);
  if (digits.length !== PAN_DIGIT_COUNT) return null;
  // Make sure stripped only contained digit-or-Devanagari-digit chars.
  if (!/^[\d०-९]+$/u.test(stripped)) return null;
  return {
    raw: input,
    digits,
  };
}

/** VAT shares PAN's format — `parseVAT` is an alias of `parsePAN`. */
export const parseVAT = parsePAN;

/** Canonical form: bare 9-digit ASCII string. */
export function formatPAN(details: PANDetails): string {
  return details.digits;
}

/** VAT shares PAN's canonicaliser. */
export const formatVAT = formatPAN;
