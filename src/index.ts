/**
 * `nepali-id-validators-pro-max` — Nepal ID format validators.
 *
 * Every validator checks **format only** — whether a string looks like a
 * valid Nepal ID of the given type. Verifying that an ID was actually issued
 * requires hitting the relevant authority's database (CDO / IRD / DoP /
 * DoTM / NIDMC) and is out of scope for a pure-logic library.
 *
 * @packageDocumentation
 *
 * @example
 * ```ts
 * import {
 *   isValidCitizenship, parseCitizenship,
 *   isValidPAN, isValidVAT,
 *   isValidPassport, parsePassport,
 *   isValidDrivingLicense,
 *   isValidNID, parseNID,
 *   detectIDType,
 * } from "nepali-id-validators-pro-max";
 *
 * isValidCitizenship("12-01-78-12345");          // true
 * isValidPAN("301234567");                        // true
 * isValidPassport("PA1234567");                   // true → e-passport
 * isValidNID("1234567890");                       // true
 * isValidNID("123-456-789-12");                   // false (NID is bare digits)
 * detectIDType("PA1234567");                      // "passport"
 * ```
 */

// ---------- Citizenship ----------
export {
  formatCitizenship,
  isValidCitizenship,
  parseCitizenship,
} from "./citizenship.js";

// ---------- PAN / VAT ----------
export {
  formatPAN,
  formatVAT,
  isValidPAN,
  isValidVAT,
  parsePAN,
  parseVAT,
} from "./pan.js";

// ---------- Passport ----------
export {
  formatPassport,
  isValidPassport,
  parsePassport,
} from "./passport.js";

// ---------- Driving license ----------
export {
  formatDrivingLicense,
  isValidDrivingLicense,
  parseDrivingLicense,
} from "./driving-license.js";

// ---------- National ID ----------
export {
  formatNID,
  isValidNID,
  parseNID,
} from "./nid.js";

// ---------- Detection ----------
export { detectIDType } from "./detect.js";

// ---------- Types ----------
export type {
  CitizenshipDetails,
  DrivingLicenseDetails,
  IDType,
  NIDDetails,
  PANDetails,
  PassportDetails,
} from "./types.js";
