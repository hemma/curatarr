# Proposal: Example widgets capability

- **Change id:** example-widgets
- **Status:** Archived
- **Author:** template authors
- **Date:** 2026-07-06

## Why

The template needs one *worked* example so the spec-driven workflow is concrete
rather than abstract: a real capability, real acceptance criteria, and real
tests that the CI gates run against. "Widgets" is a deliberately trivial domain
you delete when you start your project.

## What changes

- Adds capability **widgets** — create and list widgets with validation.
  See [`specs/widgets/spec.md`](specs/widgets/spec.md).

## Non-goals

- Persistence to Postgres in this example (the service uses an in-memory
  repository so unit tests run without Docker). A real capability wires the
  repository to pgx; the integration test shows the pattern.
- Authentication / authorization.

## Risks & open questions

- **Risk:** example code gets mistaken for production scaffolding → mitigation:
  it's clearly labelled and meant to be deleted.

## Rollout

N/A — illustrative; no migration.
