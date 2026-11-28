/**
 * National ID (राष्ट्रिय परिचय पत्र, NID) format validation.
 *
 * Issued by the National ID Management Centre (NIDMC). Per DONIDCR / Wikipedia
 * the NID is a **10-digit** number. No public-facing checksum or separator
 * convention is documented, so this validator accepts:
 *
 *  - bare 10 digits (`1234567890`)
 *  - leading/trailing whitespace (trimmed)
 *  - Devanagari and full-width digits (normalised to ASCII)
 *
 * Separators (`-` / `/` / inner spaces) are **not** accepted: the government
 * publishes no canonical separator grouping, and 10-digit grouped strings
 * would collide with citizenship and driving-license formats. Strip any
 * separators yourself before passing the value in.
 *
 * @example
 * isValidNID("1234567890");          // true
 * isValidNID("१२३४५६७८९०");           // true (Devanagari)
 * isValidNID("123-456-789-12");      // false (separators not accepted)
 * isValidNID("123456");              // false (too few digits)
 * isValidNID("12345678912");         // false (too many)
 *
 * parseNID("1234567890");
 * // { digits: "1234567890", raw: "1234567890" }
 */

import { asciifyDigits } from "./digits.js";
import type { NIDDetails } from "./types.js";

const NID_DIGIT_COUNT = 10;
const NID_RE = /^\d{10}$/;

/** True if `input` is a 10-digit NID. */
export function isValidNID(input: unknown): boolean {
  return parseNID(input) !== null;
}

/** Parse an NID string; returns `null` on bad format. */
export function parseNID(input: unknown): NIDDetails | null {
  if (typeof input !== "string") return null;

  const ascii = asciifyDigits(input.trim());
  if (!NID_RE.test(ascii)) return null;
  if (ascii.length !== NID_DIGIT_COUNT) return null;

  return {
    raw: input,
    digits: ascii,
  };
}

/** Canonical form: bare 10-digit ASCII string. */
export function formatNID(details: NIDDetails): string {
  return details.digits;
}
