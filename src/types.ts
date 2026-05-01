/**
 * Shared types.
 *
 * **Important:** every validator in this package checks **format only** —
 * whether a string looks like a valid Nepal ID of the given type. Whether
 * the ID was actually issued can only be confirmed against the relevant
 * authority's database (CDO office for citizenship, IRD for PAN/VAT,
 * Department of Passport for passports, DoTM for driving licenses, NIDMC
 * for NID). That requires a hosted API and is out of scope here.
 */

/** Distinct kinds of Nepal IDs handled by this package. */
export type IDType =
  | "citizenship"
  | "pan"
  | "vat"
  | "passport"
  | "driving-license"
  | "nid";

/** Result of `parseCitizenship`. */
export interface CitizenshipDetails {
  readonly raw: string;
  /** Canonicalised digit-groups joined with `-`. */
  readonly canonical: string;
  /** Numeric segments in order. */
  readonly groups: readonly string[];
  /** First segment interpreted as a district code (1-77) when in range. */
  readonly districtCode?: number;
  /** Last segment is conventionally the issued sequence number. */
  readonly sequence: string;
}

/** Result of `parsePassport`. */
export interface PassportDetails {
  readonly raw: string;
  readonly canonical: string;
  /** `"MRP"` (1 letter + 7 digits) or `"e-passport"` (PA + 7 digits). */
  readonly type: "MRP" | "e-passport";
  readonly prefix: string;
  readonly sequence: string;
}

/** Result of `parseDrivingLicense`. */
export interface DrivingLicenseDetails {
  readonly raw: string;
  readonly canonical: string;
  readonly groups: readonly string[];
  /** First segment interpreted as a province code (1-7) when 1-2 digits and in range. */
  readonly provinceCode?: number;
  /** Last segment is conventionally the issued sequence number. */
  readonly sequence: string;
}

/** Result of `parseNID`. */
export interface NIDDetails {
  readonly raw: string;
  /** Canonical 11-digit form (no separators). */
  readonly digits: string;
  /** Hyphenated display form `XXX-XXX-XXX-XX`. */
  readonly formatted: string;
}

/** Result of `parsePAN` / `parseVAT`. */
export interface PANDetails {
  readonly raw: string;
  /** 9 ASCII digits. */
  readonly digits: string;
}
