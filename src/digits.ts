/**
 * Internal helper: normalise input strings to ASCII digits + canonical
 * separators. Used by every validator before regex matching so that
 * Devanagari digits (`१२३४`) and varied separators (`-` / `/` / spaces)
 * don't cause false rejects.
 */

const DEV_TO_ASCII: Record<string, string> = {
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4",
  "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
};

/** Replace every Devanagari digit char with its ASCII equivalent. */
export function asciifyDigits(s: string): string {
  let out = "";
  for (const ch of s) out += DEV_TO_ASCII[ch] ?? ch;
  return out;
}

/**
 * Trim, normalise digits, and collapse separator runs.
 * Returns `""` for non-string / empty input.
 */
export function normalizeId(input: unknown): string {
  if (typeof input !== "string") return "";
  return asciifyDigits(input.trim());
}

/**
 * Strip every char that isn't an ASCII digit. Devanagari digits are
 * normalised first, so `"१२३-४५"` → `"12345"`.
 */
export function digitsOnly(input: unknown): string {
  return normalizeId(input).replace(/\D/g, "");
}

/**
 * Split an ID string on common separators (`-` / `/` / ` `) and return
 * the trimmed numeric groups. Non-digit segments are dropped.
 */
export function splitGroups(input: unknown): string[] {
  return normalizeId(input)
    .split(/[-/\s]+/)
    .map((g) => g.trim())
    .filter((g) => g.length > 0 && /^\d+$/.test(g));
}
