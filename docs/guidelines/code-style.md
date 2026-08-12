# Code style

**The linters and formatters are the source of truth.** Style is not debated in
review — it's enforced by tools that run in pre-commit and CI. If a rule is
wrong, change the config (in a PR), don't argue the diff.

## TypeScript — Biome

[Biome](https://biomejs.dev) does both linting and formatting in one fast
binary (replacing ESLint + Prettier). Config: [`biome.json`](../../biome.json).

```bash
npm run lint        # check + auto-fix
npm run lint:ci     # check only (CI)
```

Highlights: tabs off / 2-space indent, single quotes, semicolons, organized
imports, `noExplicitAny` and `noUnusedImports` as errors.

## Go — gofmt + golangci-lint

Formatting is `gofmt`/`goimports` (non-negotiable, zero-config).
[golangci-lint](https://golangci-lint.run) aggregates the linters. Config:
[`.golangci.yml`](../../.golangci.yml).

```bash
gofmt -l .          # list unformatted files
golangci-lint run   # lint
```

Enabled linters include `errcheck`, `govet`, `staticcheck`, `gosec`,
`revive`, `sqlclosecheck`, `bodyclose`, `gocritic`.

## Universal conventions

- **Names say why, not what.** `retryBudget`, not `x`. Comments explain intent
  and trade-offs, not the mechanics the code already shows.
- **Match the neighbours.** New code reads like the file around it —
  same idioms, same comment density.
- **Errors are values, handled explicitly.** No silent swallow; wrap with
  context (`fmt.Errorf("...: %w", err)` in Go).
- **Small units.** Prefer functions that do one thing; extract when a block
  needs a comment to explain what it does.
- **No dead code, no commented-out code.** Git remembers.
- **Structured logging only** (`slog` / `pino`), never `println`/`console.log`
  in committed code.

## EditorConfig

[`.editorconfig`](../../.editorconfig) sets charset, line endings, and indent
across editors so formatting is consistent before the linters even run.
