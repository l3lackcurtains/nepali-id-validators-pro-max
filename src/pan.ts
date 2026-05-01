/**
 * PAN (Permanent Account Number) and VAT registration number format validation.
 *
 * Nepal IRD issues a 9-digit PAN. VAT-registered taxpayers use the **same
 * 9-digit number** as their VAT registration number — it's the same field
 * in IRD's internal model. This package exposes both `isValidPAN` and
 * `isValidVAT` for clarity at call sites; they both accept the same format.
 *
 * Some third-party tax guides describe an internal IRD check digit, but the
 * algorithm has not been published. This validator therefore checks the
 * 9-digit shape only — definitive verification requires hitting the IRD's
 * own taxpayer-lookup endpoint.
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
  const trimmed = input.trim();
  // PAN is printed as 9 bare digits — separators would collide with citizenship's
  // grouped form (e.g. "01-78-12345" strips to 9 digits but is a citizenship #).
  if (!/^[\d०-९]+$/u.test(trimmed)) return null;
  const digits = digitsOnly(trimmed);
  if (digits.length !== PAN_DIGIT_COUNT) return null;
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
