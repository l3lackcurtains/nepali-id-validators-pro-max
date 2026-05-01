/**
 * National ID (राष्ट्रिय परिचय पत्र, NID) format validation.
 *
 * Issued by the National ID Management Centre (NIDMC). The NID is an
 * **11-digit** number, typically displayed grouped as `XXX-XXX-XXX-XX`.
 * No public-facing checksum is documented, so this validator checks the
 * 11-digit format only — Devanagari digits and any standard separator
 * are normalised on input.
 *
 * @example
 * isValidNID("123-456-789-12");     // true
 * isValidNID("12345678912");        // true (no separators)
 * isValidNID("123 456 789 12");     // true (space-separated)
 * isValidNID("१२३४५६७८९१२");          // true (Devanagari digits)
 * isValidNID("123456");             // false (wrong length)
 *
 * parseNID("12345678912");
 * // { digits: "12345678912", formatted: "123-456-789-12", raw: "12345678912" }
 */

import { digitsOnly } from "./digits.js";
import type { NIDDetails } from "./types.js";

const NID_DIGIT_COUNT = 11;

/** True if `input` is a 11-digit NID. */
export function isValidNID(input: unknown): boolean {
  return parseNID(input) !== null;
}

/** Parse an NID string; returns `null` on bad format. */
export function parseNID(input: unknown): NIDDetails | null {
  if (typeof input !== "string") return null;

  const trimmed = input.trim();
  // Reject any char besides digits and standard separators.
  if (!/^[\d०-९\-/\s]+$/u.test(trimmed)) return null;

  // Confirm 11 digits total.
  const digits = digitsOnly(trimmed);
  if (digits.length !== NID_DIGIT_COUNT) return null;

  // When separators are present, only accept the canonical 3-3-3-2 grouping.
  // Off-canonical groupings (e.g. `12-04-1234567`) collide with citizenship
  // and driving-license formats and are deliberately rejected.
  const hasSeparator = /[\s\-/]/.test(trimmed);
  if (hasSeparator) {
    const parts = trimmed.split(/[\s\-/]+/).filter((p) => p.length > 0);
    const lengths = parts.map((p) => p.length);
    if (
      parts.length !== 4 ||
      lengths[0] !== 3 ||
      lengths[1] !== 3 ||
      lengths[2] !== 3 ||
      lengths[3] !== 2
    ) {
      return null;
    }
  }

  return {
    raw: input,
    digits,
    formatted: `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 9)}-${digits.slice(9, 11)}`,
  };
}

/** Canonical formatted form `XXX-XXX-XXX-XX`. */
export function formatNID(details: NIDDetails): string {
  return details.formatted;
}
