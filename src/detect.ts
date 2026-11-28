/**
 * Best-effort ID-type detection.
 *
 * Tries the validators in a deliberate order:
 *   1. **passport** — letter prefix + 7-8 digits, or all-numeric 7-8 digits
 *   2. **NID** — 10 bare digits (separators are rejected)
 *   3. **PAN/VAT** — exactly 9 digits (returned as `"pan"` since PAN/VAT share the field)
 *   4. **driving-license** — 2-4 numeric groups, first in [1, 77], last ≥ 7 digits
 *   5. **citizenship** — 2-4 numeric groups, first in [1, 77]
 *
 * Returns `null` if none of the validators match.
 *
 * DL is tried before citizenship because both share the district-code [1, 77]
 * first group; the disambiguator is the last-group length (DL requires ≥ 7
 * digits, citizenship sequences are typically shorter). A grouped number with
 * a long final segment is therefore tagged as DL even if it could also parse
 * as citizenship.
 *
 * If you know the type at the call site, prefer the targeted `isValid*`
 * function — it's faster and unambiguous.
 */

import { isValidCitizenship } from "./citizenship.js";
import { isValidDrivingLicense } from "./driving-license.js";
import { isValidNID } from "./nid.js";
import { isValidPAN } from "./pan.js";
import { isValidPassport } from "./passport.js";
import type { IDType } from "./types.js";

/** Detect the most plausible Nepal ID type for the given input. */
export function detectIDType(input: unknown): IDType | null {
  if (typeof input !== "string" || input.length === 0) return null;
  if (isValidPassport(input)) return "passport";
  if (isValidNID(input)) return "nid";
  if (isValidPAN(input)) return "pan";
  if (isValidDrivingLicense(input)) return "driving-license";
  if (isValidCitizenship(input)) return "citizenship";
  return null;
}
