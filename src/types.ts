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
  /**
   * `"MRP"` for Machine-Readable Passports (letter prefix + digits, or all-numeric
   * legacy forms), `"e-passport"` for biometric passports (one or two letter prefix
   * + digits). The exact issuing rules are not publicly documented, so the
   * boundary is heuristic: anything with no letter or a single-letter prefix is
   * tagged MRP; anything with a 2-letter prefix is tagged e-passport.
   */
  readonly type: "MRP" | "e-passport";
  /** Letter prefix (may be empty for all-numeric MRPs). */
  readonly prefix: string;
  /** Numeric portion. */
  readonly sequence: string;
}

/** Result of `parseDrivingLicense`. */
export interface DrivingLicenseDetails {
  readonly raw: string;
  readonly canonical: string;
  readonly groups: readonly string[];
  /**
   * First segment as a number (1-77). In the canonical DoTM layout
   * `XX-XX-XXXXXXXX` this pair is the province code and the office code
   * follows in the second segment; the name is kept for backwards
   * compatibility.
   */
  readonly districtCode: number;
  /** Last segment is conventionally the issued sequence number. */
  readonly sequence: string;
}

/** Result of `parseNID`. */
export interface NIDDetails {
  readonly raw: string;
  /** Canonical 10-digit form (no separators). */
  readonly digits: string;
}

/** Result of `parsePAN` / `parseVAT`. */
export interface PANDetails {
  readonly raw: string;
  /** 9 ASCII digits. */
  readonly digits: string;
}
