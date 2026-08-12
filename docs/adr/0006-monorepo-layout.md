# 0006 — Monorepo layout

- **Status:** Accepted
- **Date:** 2026-07-06
- **Deciders:** template authors

## Context and problem statement

A project may grow to several web apps and services sharing conventions, docs,
CI, and some code. We need a repository strategy that keeps them coherent
without premature fragmentation.

## Decision drivers

- One source of truth for conventions, specs, docs, CI.
- Atomic cross-cutting changes (touch a service and its caller in one PR).
- Simple to start; room to grow.

## Considered options

- **Monorepo** (`apps/` + `services/` + `packages/` + `infra/`) — everything in
  one repo, shared tooling, atomic changes.
- **Minimal single-purpose starter** — one app/service, split later. Simpler
  start, but conventions duplicate as you grow.
- **Multiple repos** — strong isolation, but conventions/CI/specs drift and
  cross-cutting changes span PRs.

## Decision

A **monorepo** with npm workspaces (TS) and `go.work` (Go):

```
apps/  services/  packages/  infra/  openspec/  docs/  scripts/
```

CI builds only what changed (path filters). Specs, ADRs, and tooling are shared.

## Consequences

- **Good:** single source of conventions/specs, atomic changes, shared CI, easy
  code sharing via `packages/`.
- **Bad / trade-off:** CI must scope work by path to stay fast; access control
  is repo-wide.
- **Follow-ups:** path-filtered workflows; `go.work` + workspaces wiring.

## Links

- Related: [0002](0002-language-split-go-services-ts-web.md)
