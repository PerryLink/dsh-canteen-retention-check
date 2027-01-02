# dsh-canteen-retention-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Check canteen food-sample retention logs for the 4 core fields, 125g minimum weight, 48-hour refrigerated holding window, template placeholders, and cross-table menu coverage (CF-001…CF-010).

![dsh-canteen-retention-check tool card](docs/assets/dsh-canteen-retention-check-tool-card-2026-12-13.png)

## Overview

`dsh-canteen-retention-check` is a local, read-only DeepSeek Harness (DSH) checker plugin for canteen managers and food-safety officers. It evaluates JSON/YAML retention logs against `rules/canteen-retention.yaml` (9 single-table rules + 1 cross-table menu rule), flagging missing core fields, underweight samples (< 125g), premature disposal (< 48h), unformatted timestamps, placeholders, and unretained menu dishes.

## Quick Start

### 1. Install the plugin

```bash
dsh plugin --profile <name> add dsh-canteen-retention-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/CF-001-unsafe.yaml`)*


### 2. Run with the bundled sample

Ask DeepSeek Harness in chat:

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

Or run the bundled script:

```bash
node samples/quickstart/run.mjs
```

The plugin evaluates `samples/quickstart/input/CF-001-unsafe.yaml` and returns findings (1 `error`, `skipped: 1`) along with a full Markdown report.

![dsh-canteen-retention-check quickstart example](docs/assets/quickstart.png)

## Core Capabilities

- **9 single-table checks (CF-001…CF-009)**: Verifies dish name, sample weight ≥ 125g, retention timestamp (down to hour:minute and not in the future), staff signature/name, ≥ 48h refrigeration before disposal, meal period, and absence of `XXX`/`待填` placeholders.
- **Cross-table menu coverage (CF-010)**: Pass `menuFile` or `menuMaterial` to join the serving menu against retention logs by date + meal + dish; when omitted, `CF-010` explicitly reports `skipped`.
- **Evidence-driven severities**: Direct statutory mandates (such as 125g and 48h) emit `error`, while principle-derived rules cap at `warn`.
- **Offline & zero mutation**: Pure ESM with zero network calls or telemetry; returns both human-readable `markdown` and structured `reportJson`.

## How It Works

The tool reads the retention log (and optional serving menu), validates field presence, weight thresholds, and 48-hour intervals locally, performs cross-table matching when a menu is provided, and outputs `issues`, `skipped`, and a mandatory disclaimer.

![dsh-canteen-retention-check workflow](docs/assets/dsh-canteen-retention-check-flow-v5-light.svg)

## Commands, Tools & UI

| Tool | Risk Level | Purpose |
|---|---|---|
| `canteen_retention_check` | R0 (Read-only) | Evaluates retention logs (and optional serving menus) against CF-001…CF-010 and returns Markdown + JSON reports |

See [docs/configuration.md](docs/configuration.md) for all 6 parameters (`file`, `material`, `menuFile`, `menuMaterial`, `rulesFile`, `only`) and all 10 rules.

## Configuration

Works out of the box with `rules/canteen-retention.yaml`. Override `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, or `timeoutMs` (default `120000`) in `cordis.patch.yml`. Full details are in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Read-only & offline**: Never modifies source logs, writes no files, makes zero network requests, and invokes no external models.
- **Ledger check, not kitchen inspection**: A blank cell indicates an unrecorded entry rather than proving no sample was retained; conclusions belong to human reviewers.
- **Input format**: Reads JSON/YAML natively; convert Excel logs in chat before running.

## Compatibility

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `>=24.9.0 <25 || >=26.13.1` · Offline read-only rule checker
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **4,917** (2026-10-23 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-canteen-retention-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Extensions & Advanced Usage

- Supply `menuFile` or `menuMaterial` to activate `CF-010` cross-table menu-vs-sample verification.
- Pass `only` at call time to run a focused subset of rules (e.g., `["CF-002", "CF-006"]`).

## FAQ

**Q: Why does a single-table run show `skippedCount: 1`?**
A: `CF-010` requires a serving menu (`menuFile` or `menuMaterial`) for cross-table matching and reports `skipped` when none is supplied.

**Q: What if retention timestamps omit hours and minutes?**
A: `CF-005` emits a `warn` because exact 48-hour holding duration cannot be verified without hour:minute precision.

**Q: Are my logs ever uploaded externally?**
A: No. Everything executes locally with zero network activity.

## Ecosystem & Interoperability

- Pairs with [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) when extracting retention tables from Excel workbooks before verification.
- Browse all 99 PerryLink DSH plugins in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run check
```

`pnpm run check` executes `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
