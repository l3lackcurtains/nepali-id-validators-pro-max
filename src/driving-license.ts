/**
 * Driving license number format validation (post-2017 smart-card format).
 *
 * The Department of Transport Management (DoTM) issues smart-card licenses
 * with a number formatted as several numeric groups joined by `-` or `/`:
 *
 *  - **3 to 4 numeric groups** separated by `-` or `/`
 *  - **First group MUST be a province code** (1 .. 7). This is the primary
 *    disambiguator from citizenship-number formats (which use district codes
 *    up to 77). Pre-2017 license formats are not validated here.
 *  - Middle groups encode district + vehicle category code
 *  - **Last group is the sequence number** (5+ digits)
 *  - Total digit count: 8 to 16 (commonly 10-13)
 *
 * @example
 * isValidDrivingLicense("01-04-12345678");        // true (province 1)
 * isValidDrivingLicense("3-12-34-12345678");      // true (4 groups, province 3)
 * isValidDrivingLicense("12-04-12345678");        // false (province > 7)
 *
 * parseDrivingLicense("01-04-12345678");
 * // {
 * //   raw: "01-04-12345678",
 * //   canonical: "01-04-12345678",
 * //   groups: ["01", "04", "12345678"],
 * //   provinceCode: 1,
 * //   sequence: "12345678",
 * // }
 */

import { normalizeId } from "./digits.js";
import type { DrivingLicenseDetails } from "./types.js";

const MIN_DIGITS = 8;
const MAX_DIGITS = 16;
const MIN_GROUPS = 3;
const MAX_GROUPS = 4;
const MIN_SEQUENCE_DIGITS = 5;
const MAX_PROVINCE_CODE = 7;

/** True if `input` looks like a driving-license number. */
export function isValidDrivingLicense(input: unknown): boolean {
  return parseDrivingLicense(input) !== null;
}

/** Parse a driving-license string; returns `null` on bad format. */
export function parseDrivingLicense(input: unknown): DrivingLicenseDetails | null {
  const normalised = normalizeId(input);
  if (normalised.length === 0) return null;

  // Reject any non-digit / non-separator chars.
  if (!/^[\d\-/\s]+$/.test(normalised)) return null;

  const rawGroups = normalised.split(/[-/\s]+/).filter((g) => g.length > 0);
  if (rawGroups.some((g) => !/^\d+$/.test(g))) return null;
  const groups = rawGroups;

  if (groups.length < MIN_GROUPS || groups.length > MAX_GROUPS) return null;

  const totalDigits = groups.reduce((n, g) => n + g.length, 0);
  if (totalDigits < MIN_DIGITS || totalDigits > MAX_DIGITS) return null;

  const sequence = groups[groups.length - 1]!;
  if (sequence.length < MIN_SEQUENCE_DIGITS) return null;

  // Province code is mandatory and must be in [1, 7] (post-2017 spec).
  const first = groups[0]!;
  if (first.length > 2) return null;
  const provinceCode = parseInt(first, 10);
  if (!Number.isFinite(provinceCode) || provinceCode < 1 || provinceCode > MAX_PROVINCE_CODE) {
    return null;
  }

  return {
    raw: typeof input === "string" ? input : String(input),
    canonical: groups.join("-"),
    groups,
    provinceCode,
    sequence,
  };
}

/** Canonical form: groups joined by `-`. */
export function formatDrivingLicense(details: DrivingLicenseDetails): string {
  return details.groups.join("-");
}
