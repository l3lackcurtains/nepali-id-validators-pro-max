/**
 * Internal helper: normalise input strings to ASCII digits.
 *
 * Used by every validator before regex matching so that Devanagari digits
 * (`१२३४`), full-width digits (`１２３４`) and varied separators
 * (`-` / `/` / spaces) don't cause false rejects.
 */

/**
 * Non-ASCII digit characters mapped to their ASCII equivalent —
 * Devanagari (U+0966..U+096F) and full-width (U+FF10..U+FF19).
 */
const DIGIT_TO_ASCII: Record<string, string> = {
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4",
  "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
  "０": "0", "１": "1", "２": "2", "３": "3", "４": "4",
  "５": "5", "６": "6", "７": "7", "８": "8", "９": "9",
};

/** Replace every non-ASCII digit char with its ASCII equivalent. */
export function asciifyDigits(s: string): string {
  let out = "";
  for (const ch of s) out += DIGIT_TO_ASCII[ch] ?? ch;
  return out;
}

/**
 * Trim and normalise digits.
 *
 * Returns `""` for non-string / empty input. Separators are left untouched —
 * each validator decides which separators its format allows.
 */
export function normalizeId(input: unknown): string {
  if (typeof input !== "string") return "";
  return asciifyDigits(input.trim());
}
