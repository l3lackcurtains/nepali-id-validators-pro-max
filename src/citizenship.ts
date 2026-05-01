/**
 * Citizenship number (नागरिकता नम्बर) format validation.
 *
 * Nepal citizenship certificates are issued by the District Administration
 * Office (CDO). The number on the certificate has been formatted differently
 * across eras and CDOs, but the on-the-ground reality is:
 *
 *  - **2 to 4 numeric groups** separated by `-` or `/` (sometimes spaces)
 *  - **First group is the issuing district code** (1 .. 77)
 *  - **Last group is the issued sequence number** (1+ digits)
 *  - Middle groups encode municipality / ward / year — varies by office
 *  - Total digit count: 5 to 16 (commonly 8-12)
 *
 * This validator accepts any string matching that broad pattern. Devanagari
 * digits are normalised on input.
 *
 * @example
 * isValidCitizenship("12-01-78-12345");        // true
 * isValidCitizenship("12/01/78/12345");        // true (slash separator)
 * isValidCitizenship("१२-०१-७८-१२३४५");          // true (Devanagari digits)
 * isValidCitizenship("hello");                  // false
 * isValidCitizenship("99-01-78-12345");        // false (district code > 77)
 *
 * parseCitizenship("12-01-78-12345");
 * // {
 * //   raw: "12-01-78-12345",
 * //   canonical: "12-01-78-12345",
 * //   groups: ["12", "01", "78", "12345"],
 * //   districtCode: 12,
 * //   sequence: "12345",
 * // }
 */

import { normalizeId } from "./digits.js";
import type { CitizenshipDetails } from "./types.js";

/** Total digit-count bounds — empirically observed across CDO formats. */
const MIN_DIGITS = 5;
const MAX_DIGITS = 16;
/** Group-count bounds. */
const MIN_GROUPS = 2;
const MAX_GROUPS = 4;
/** Number of districts in Nepal. */
const MAX_DISTRICT_CODE = 77;

/** True if `input` looks like a citizenship number. */
export function isValidCitizenship(input: unknown): boolean {
  return parseCitizenship(input) !== null;
}

/** Parse a citizenship-number string; returns `null` if it doesn't match. */
export function parseCitizenship(input: unknown): CitizenshipDetails | null {
  const normalised = normalizeId(input);
  if (normalised.length === 0) return null;

  // Reject if any character besides digits and `-` / `/` / spaces appears.
  if (!/^[\d\-/\s]+$/.test(normalised)) return null;

  // Strict: every separator-delimited segment MUST be all digits — no
  // mixed-content "groups" silently dropped.
  const rawGroups = normalised.split(/[-/\s]+/).filter((g) => g.length > 0);
  if (rawGroups.some((g) => !/^\d+$/.test(g))) return null;
  const groups = rawGroups;

  if (groups.length < MIN_GROUPS || groups.length > MAX_GROUPS) return null;

  const totalDigits = groups.reduce((n, g) => n + g.length, 0);
  if (totalDigits < MIN_DIGITS || totalDigits > MAX_DIGITS) return null;

  const districtCode = parseInt(groups[0]!, 10);
  if (!Number.isFinite(districtCode) || districtCode < 1 || districtCode > MAX_DISTRICT_CODE) {
    return null;
  }

  const last = groups[groups.length - 1]!;
  return {
    raw: typeof input === "string" ? input : String(input),
    canonical: groups.join("-"),
    groups,
    districtCode,
    sequence: last,
  };
}

/** Render a parsed citizenship in canonical `XX-XX-XX-XXXXX` form. */
export function formatCitizenship(details: CitizenshipDetails): string {
  return details.groups.join("-");
}
