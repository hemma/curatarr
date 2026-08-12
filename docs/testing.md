# Testing

The template enforces a **full test pyramid with coverage gates**. Tests are
part of every change (see [CLAUDE.md](../CLAUDE.md)), and every acceptance
criterion must be exercised by at least one test — CI checks this. See ADR
[0009](adr/0009-testing-strategy.md).

```
        ╱────────────╲     e2e (Playwright) — few, critical user journeys
      ╱────────────────╲   integration (real Postgres via testcontainers)
    ╱────────────────────╲ unit (Go testing / Vitest) — many, fast
```

## Layers

### Unit — fast, isolated, plentiful
- **Go**: standard `testing` + table-driven tests; `testify` for assertions.
  No network, no DB. Live next to the code (`foo_test.go`).
- **TS**: [Vitest](https://vitest.dev). Component tests with Testing Library.

### Integration — real dependencies, real Postgres
- Spun up with **[testcontainers](https://testcontainers.com)** so tests hit a
  genuine Postgres (with `pg_cron`/`pg_trgm`), not a mock. This is where
  repository code, migrations, jobs, and SQL are proven.
- Go: `//go:build integration` tag; started once per package.
- TS: Vitest against a testcontainers Postgres for data-layer code.

### End-to-end — the user's path
- **[Playwright](https://playwright.dev)** drives the web app against a
  locally-composed stack (web + api + Postgres). Cover only the critical
  journeys (signup, the core happy path, a key failure path).

## Coverage gates

CI blocks merge below threshold:

| Scope | Tool | Gate |
|---|---|---|
| Go | `go test -coverprofile` + [go-test-coverage] | ≥ 80% (per-package floor configurable) |
| TS | Vitest `--coverage` (v8) | ≥ 80% lines/branches |
| e2e | Playwright | required journeys must pass (not %-gated) |

[go-test-coverage]: https://github.com/vladopajic/go-test-coverage

Thresholds live in config (`.testcoverage.yml`, `vitest.config.ts`) so they're
visible and tunable per project — but never below the floor without an ADR.

## Acceptance-criteria traceability

Every capability-namespaced `AC-<capability>-<n>` in a change spec names its
covering test(s), and `scripts/check-ac-traceability.mjs` asserts each AC ID
actually appears in a test file. Because ids are globally unique, a test maps to
exactly one criterion — a criterion with no test of its own fails the
`spec-check` workflow. This is how
"specs and their ACs are enforced automatically" (see
[agentic-workflow.md](agentic-workflow.md)).

## Running

```bash
npm run test            # TS unit
npm run test:coverage   # TS with coverage gate
npm run e2e             # Playwright
go test ./...           # Go unit
go test -tags=integration ./...   # Go integration (needs Docker)
```

## Principles

- **Test behavior, not implementation.** Assert on observable outputs.
- **Prefer real over mocked** for the data layer — that's what testcontainers
  is for.
- **Deterministic.** No sleeps, no real clocks (inject time), no shared mutable
  state across tests.
- **A failing test is a spec.** A bug fix starts with a red test that reproduces
  it.
