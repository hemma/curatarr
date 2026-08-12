# 0009 — Full test pyramid with coverage gates

- **Status:** Accepted
- **Date:** 2026-07-06
- **Deciders:** template authors

## Context and problem statement

Agentic development produces a lot of code quickly; without strong automated
verification, quality regresses silently. We need a testing strategy that gives
real confidence and is enforced in CI, tied to the acceptance criteria of each
spec.

## Decision drivers

- High confidence, especially in the data layer (where "postgres is enough"
  concentrates logic: jobs, search, cache, cron).
- Catch regressions automatically; block merge on failure.
- Tie tests to acceptance criteria.

## Considered options

- **Full pyramid + coverage gates** — unit + integration (real Postgres) + e2e,
  with enforced coverage thresholds.
- **Pragmatic (no hard coverage gate)** — same layers, coverage reported not
  enforced.
- **Lean (unit + typecheck only)** — fastest, but weak on the data layer that
  matters most here.

## Decision

Enforce a **full pyramid with coverage gates**:

- **Unit** — Go `testing`, Vitest. Fast, no I/O.
- **Integration** — real Postgres via **testcontainers** (with our extensions).
- **e2e** — **Playwright** over the composed stack for critical journeys.
- **Coverage** — ≥80% (Go via go-test-coverage, TS via Vitest v8), enforced in
  CI. Thresholds in config, never lowered below floor without an ADR.
- **AC traceability** — every acceptance criterion is referenced by a test;
  enforced by `scripts/check-ac-traceability.mjs`.

## Consequences

- **Good:** real confidence in the data-heavy core; regressions blocked
  automatically; ACs provably tested.
- **Bad / trade-off:** slower CI and more test code; integration/e2e need Docker.
  Mitigated by path-filtered CI and parallelism.
- **Follow-ups:** [testing.md](../testing.md), `.testcoverage.yml`.

## Links

- Docs: [../testing.md](../testing.md)
- Related: [0007](0007-spec-driven-openspec-convention.md)
