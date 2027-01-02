# Canteen Retention Check (dsh-canteen-retention-check)

A local, read-only DeepSeek Harness (DSH) ledger checker plugin for canteen managers and food-safety officers. It evaluates JSON/YAML food-sample retention logs against `rules/canteen-retention.yaml` (`CF-001`…`CF-010`: 9 single-table checks + 1 cross-table serving-menu check), flagging missing core fields, underweight samples (< 125g), premature disposal (< 48h), unformatted timestamps, leftover placeholders, and unretained menu dishes.

## When to Use

- Routine canteen self-audits to catch samples under 125g, refrigeration intervals under 48 hours, timestamps missing hour:minute precision, or leftover `XXX`/`待填` placeholders.
- Cross-table menu reconciliation (`CF-010`) by passing `menuFile` or `menuMaterial` to verify that every served dish has a matching retained sample by date, meal, and dish.
- Targeted re-checks using the `only` parameter (for example, `["CF-002", "CF-006"]`).

## Try This First After Install

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

Evaluates `samples/quickstart/input/CF-001-unsafe.yaml` directly (or run `node samples/quickstart/run.mjs` offline) to preview findings (`1 error`, `skipped: 1`) and the full Markdown report.

## Core Capabilities

- **9 Single-Table Checks (`CF-001`…`CF-009`)**: Verifies dish name, sample weight ≥ 125g, timestamp precision and future-date check, staff name, ≥ 48h refrigerated holding window, meal period, and placeholder cleanup.
- **Cross-Table Menu Coverage (`CF-010`)**: Explicitly reports `skipped` when no serving menu is provided rather than passing silently.
- **Evidence-Driven Severities**: Direct statutory mandates (125g floor, 48h window) emit `error`; principle-derived checks cap at `warn`.
- **Offline & Read-Only**: Registers the `R0` read-only tool `canteen_retention_check`, returning both `markdown` and structured `reportJson`.

## Scope & Boundaries

- Checks only what is recorded in the JSON/YAML ledger—a blank cell means unrecorded rather than proving no physical sample was kept. Final compliance judgment remains with human reviewers.
