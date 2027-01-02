# Changelog

## [Unreleased]

## [0.2.20] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.2.19] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.2.17] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.16] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.15] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.14] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.


## [0.2.13] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.12] - 2026-12-15

### Fixed

- Docs: add the missing `current version` line to README-es/pt/hi (`0.2.11`, matching `package.json`).

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies and docs aligned to the 0.3 line.

## [0.2.11] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-canteen-retention-check-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool result is this plugin's genuine `canteen_retention_check` output (44 tests pass; 1 error, 1 check skipped). `capture.json` and `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors and assertions. README notes are synced to the real capture and the old generated banner/flow/demo images stay in `docs/assets/` for external deep links. No code/API change.

## [0.2.10] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.2.9] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.2.8] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.7] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.6] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.5] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.2.4] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## 0.2.0

Adds the first cross-table rule in the family: every dish on the menu must have a
retained sample.

- **A single table cannot express this.** It can say "this row's weight is under
  125 g"; only a join can say "this dish was served and has no sample row at all" —
  which is what 第四十条 actually requires (「每餐次加工制作的每**种**食品成品」).
- **The two directions are kept apart.** A dish without a sample is a kitchen
  finding; a sample without a dish is a ledger finding. One "unmatched" bucket would
  lose which.
- `Locator.table` is new, so row 3 of the menu and row 3 of the ledger no longer
  render the same, and it participates in the issue id hash.
- **CF-010 lives in `crossRules:`, not `rules:`.** Single-table runs cannot execute
  it, so they list it under 未执行 with the reason — silently omitting it would read
  as "everything ran". No fixture pair is claimed for it, because a fixture cannot
  make a two-file rule run on one file.
- `sync-shared.mjs` now ships `join.ts` and the xlsx writer only to packs that
  import them: an ordinary pack still carries 14 shared modules, this one 15, and
  site-log 16.
- 44 tests.


## 0.1.0

First release. Nine single-table rules over a canteen retention ledger.

- The four record elements and the 125-gram floor come from one quoted clause
  (《学校食品安全与营养健康管理规定》第四十条), so those checks are `direct` and
  may reach `error`.
- The 48-hour window is checked as a whole-day gap and labelled as such, not as a
  quotation of a clause it does not appear in.
- A column absent from the ledger is reported as "not applicable", not as a
  violation on every row: a sheet with the wrong headers is a shape problem, and
  "every row is wrong" would bury it.
- Nine fixture pairs, each violating exactly the rule under test so a failure
  names the cause.
- The pack's field references were rewritten from Chinese labels to the family's
  canonical names (`foodName`, `sampleWeight`, `sampledAt`, `keeper`, `removedAt`,
  `meal`), matching how every other pack in this family addresses columns.
