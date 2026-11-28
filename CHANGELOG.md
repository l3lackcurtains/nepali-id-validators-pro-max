# Changelog

## [1.2.0](https://github.com/l3lackcurtains/nepali-id-validators-pro-max/compare/v1.1.0...v1.2.0) (2026-11-28)


### Features

* add validation and parsing for Nepal ID formats ([3f3c0fa](https://github.com/l3lackcurtains/nepali-id-validators-pro-max/commit/3f3c0fa957d1af214c1b3e56d14075a7bbec2c4a))
* enhance validation and parsing for Nepal ID formats ([4f03bda](https://github.com/l3lackcurtains/nepali-id-validators-pro-max/commit/4f03bda3b6b46c3bfc27deaf3dfd1c556a57914a))
* modernize toolchain and fix correctness issues for 2026-2027 ([bd0d65d](https://github.com/l3lackcurtains/nepali-id-validators-pro-max/commit/bd0d65d7b461ca05146aa7345724698a7b8f15cc))

## [1.1.0] - 2026-11-28

### Added
- **Full-width digits are now accepted and canonicalised.** `DIGIT_TO_ASCII` covers Devanagari
  (`०-९`) **and** full-width (`１２３`, U+FF10–U+FF19) digits — the latter are produced by CJK
  keyboards and some form libraries, and were previously rejected by every validator. Inputs
  canonicalise to ASCII. This is additive: no previously-accepted input changes result.
- `test/regressions.test.ts` — 44 new tests, including a harness that **parses every `@example`
  in `src/**`** and re-checks the claimed value against the running code (32 claims), plus
  source-level guards that the corrected documentation claims cannot come back.

### Fixed
- **The package entry point documented a behaviour the library does not have.**
  `isValidNID("123-456-789-12"); // true` — NID accepts **bare 10 digits only**; separators are
  rejected (as `src/nid.ts`, `README.md` and `llms.txt` all state). The example now shows
  `isValidNID("1234567890")` → `true` and `isValidNID("123-456-789-12")` → `false`.
- **`parsePAN` matched with a Devanagari-only character class *before* normalising**, unlike every
  other validator. It now normalises first and matches `/^\d+$/`, so full-width input is accepted
  consistently across all five ID types.
- Removed dead internal code `splitGroups()` and `digitsOnly()` — never called by any module and
  never reachable from the package entry point (confirmed absent from the built output).

### Changed (docs only)

- The **detector** doc said *"NID — 10 digits (with optional separators)"*, contradicting
  `parseNID`, which rejects separators. Now *"10 bare digits (separators are rejected)"*.
- The **PAN** doc implied inner whitespace was stripped. In fact only *surrounding* whitespace is
  normalised; inner whitespace, `-` and `/` are rejected on purpose (a grouped citizenship number
  like `"01-78-12345"` strips to exactly 9 digits). The doc now says so, and why.
- The **`normalizeId` doc** claimed it "collapses separator runs" — it never did (callers split on
  `[-/\s]+`, which collapses them). The doc now states separators are left untouched.
- The **passport** doc claimed the shape follows ICAO 9303 ("up to 9 alphanumeric characters"),
  but `EPASSPORT_RE` accepts 10 (`"PA12345678"`). The doc now lists the accepted shapes and states
  plainly that the 2-letter e-passport form can reach 10 characters — one over ICAO's 9-character
  document-number field — and that the extra length is accepted deliberately.
- The **citizenship** module doc claimed the middle groups "encode municipality / ward / year".
  The Citizenship Rules (नागरिकता नियमावली, Nepal Gazette, Ashadh 2083) define the number as
  **district code – office code – last two digits of the year of issue – serial**
  (e.g. `12-01-83-70001`). The doc now states the official layout.
- The **driving-licence** module cited a third-party checker site, yet the canonical layout
  `XX-XX-XXXXXXXX` is **province code – office code – 8-digit serial** (the district/office code
  is the *second* group). The docs now describe the real layout, the province/office distinction
  and the ≤2-digit first-group rule. `DrivingLicenseDetails.districtCode` keeps its name for
  backwards compatibility while holding the first segment — noted in its own doc.

### Verified correct — no change needed

- **Regexes** are all anchored (no partial matches: `"abc1234567Axyz"` is rejected), contain no
  unescaped `.`/`-` inside character classes and have no nested quantifiers (no ReDoS — 200 k-char
  adversarial inputs complete in ~60 ms). `\d` is ASCII-only, so Devanagari or full-width digits
  cannot slip past a bare `\d` test.
- **False positives: 0** across 200 000 random junk strings for all five validators and for
  `detectIDType`; 0 for citizenship/DL on random digit strings (they require separators).
- **Round trips:** `format(x) === x.canonical` and re-parsing is stable for all five types.
- **Hostile input never throws** — null, undefined, numbers, NaN, Infinity, objects, arrays,
  whitespace-only, NUL, zero-width space, lone surrogates and 100 k-char strings: validators
  return `false`, parsers return `null`.
- `detectIDType` precedence is deterministic and matches the documented order
  (passport → NID → PAN → DL → citizenship).

### Post-release review
- CI, release and `prepublishOnly` now run `npm run build` **before** `npm run lint`. `dist/` is gitignored, so publint on a fresh checkout previously failed with seven missing-file errors.

### Tooling

- Toolchain upgraded to the 2026 stack: **tsup 9**, **TypeScript 6**, **Vitest 5**, Node **≥ 22**,
  ES2022 target.
- `exports` map restructured to per-condition types (`import` → `.d.ts`, `require` → `.d.cts`) —
  CommonJS consumers on `moduleResolution: node16` no longer receive ESM type declarations.
- `tsconfig.json`: ES2022 target/lib, `moduleDetection: force`, `verbatimModuleSyntax: true`.
- Added a GitHub Actions CI workflow: typecheck → test → **publint** → build, on Node 22 and 24.
- Added `publint` as a devDependency and a `npm run lint` script — it catches packaging mistakes
  (bad `exports` maps, missing files, wrong `main`/`types`) before they reach a registry.

## [1.0.0]

- Initial release.
