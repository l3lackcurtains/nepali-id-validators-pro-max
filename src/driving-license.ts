/**
 * Driving license number format validation (post-2017 smart-card format).
 *
 * The Department of Transport Management (DoTM) issues smart-card licenses
 * with a number formatted as numeric groups joined by `-` or `/`. Per
 * licenseprintcheck.com / merolicense.com / ictbyte.com the canonical form is
 * `XX-XX-XXXXXXX` where the first group is a **district code (1-77)**, the
 * middle group is the issuing-office / vehicle-category code, and the last
 * group is the sequence number.
 *
 *  - **2 to 4 numeric groups** separated by `-` or `/`
 *  - **First group is a district code in [1, 77]** (matches citizenship)
 *  - **Last group must be ≥ 7 digits** — this is the primary disambiguator
 *    from citizenship numbers, whose sequence segments are typically shorter
 *  - Total digit count: 9 to 16 (commonly 11-13)
 *
 * @example
 * isValidDrivingLicense("01-04-12345678");        // true (district 1)
 * isValidDrivingLicense("3-12-34-12345678");      // true (4 groups, district 3)
 * isValidDrivingLicense("12-04-12345678");        // true (district 12 — Sunsari)
 * isValidDrivingLicense("99-04-12345678");        // false (district > 77)
 * isValidDrivingLicense("01-04-123456");          // false (sequence < 7 digits)
 *
 * parseDrivingLicense("12-04-12345678");
 * // {
 * //   raw: "12-04-12345678",
 * //   canonical: "12-04-12345678",
 * //   groups: ["12", "04", "12345678"],
 * //   districtCode: 12,
 * //   sequence: "12345678",
 * // }
 */

import { normalizeId } from "./digits.js";
import type { DrivingLicenseDetails } from "./types.js";

const MIN_DIGITS = 9;
const MAX_DIGITS = 16;
const MIN_GROUPS = 2;
const MAX_GROUPS = 4;
const MIN_SEQUENCE_DIGITS = 7;
const MAX_DISTRICT_CODE = 77;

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

  // First group is a district code in [1, 77].
  const first = groups[0]!;
  if (first.length > 2) return null;
  const districtCode = parseInt(first, 10);
  if (!Number.isFinite(districtCode) || districtCode < 1 || districtCode > MAX_DISTRICT_CODE) {
    return null;
  }

  return {
    raw: typeof input === "string" ? input : String(input),
    canonical: groups.join("-"),
    groups,
    districtCode,
    sequence,
  };
}

/** Canonical form: groups joined by `-`. */
export function formatDrivingLicense(details: DrivingLicenseDetails): string {
  return details.groups.join("-");
}
