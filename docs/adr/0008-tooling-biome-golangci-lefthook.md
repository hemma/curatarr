# 0008 — Biome, golangci-lint, lefthook, Conventional Commits

- **Status:** Accepted
- **Date:** 2026-07-06
- **Deciders:** template authors

## Context and problem statement

Style and quality should be enforced by tooling, not review discipline, and the
tooling should be fast and low-config so it actually runs on every change.

## Decision drivers

- Enforce automatically in pre-commit and CI.
- Minimal, fast tools; few moving parts.
- Works across a Go + TypeScript monorepo.

## Considered options

- **TS lint/format:** Biome (one fast binary) vs ESLint + Prettier (ubiquitous,
  slower, more config). → **Biome**.
- **Go lint:** golangci-lint (community default aggregator) + gofmt. → **yes**.
- **Hooks:** lefthook (single binary, language-agnostic, parallel) vs
  husky+lint-staged (Node-only). → **lefthook**.
- **Commits:** Conventional Commits + release-please (auto changelog/releases) vs
  freeform. → **Conventional Commits**.

## Decision

- **Biome** for TypeScript lint + format.
- **golangci-lint** + gofmt/goimports for Go.
- **lefthook** runs format/lint/commitlint/gitleaks on pre-commit and tests on
  pre-push.
- **Conventional Commits**, enforced by commitlint, feeding **release-please**
  for automated changelog and releases.

## Consequences

- **Good:** consistent style with near-zero debate; fast local feedback; one
  hooks tool for both languages; automated changelog.
- **Bad / trade-off:** Biome's ecosystem is younger than ESLint's (acceptable;
  rules cover our needs); contributors must learn the commit format (commitlint
  guides them).
- **Follow-ups:** [guidelines/code-style.md](../guidelines/code-style.md),
  [guidelines/git-and-commits.md](../guidelines/git-and-commits.md).

## Links

- Config: [../../biome.json](../../biome.json),
  [../../.golangci.yml](../../.golangci.yml),
  [../../lefthook.yml](../../lefthook.yml)
