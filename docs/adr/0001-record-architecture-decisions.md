# 0001 — Record architecture decisions

- **Status:** Accepted
- **Date:** 2026-07-06
- **Deciders:** template authors

## Context and problem statement

This template encodes many opinionated choices (language split, one datastore,
deploy target, tooling). Future readers — human and agent — need to know *why*
each was made, so decisions can be revisited deliberately rather than
accidentally eroded.

## Decision drivers

- Decisions must survive team/context changes and long gaps.
- Agents (Claude) need durable, discoverable rationale to make consistent
  changes.
- Reversing a choice should be a visible, recorded act.

## Considered options

- **ADRs (MADR format) in-repo** — lightweight Markdown, versioned with code.
- **A wiki / external doc** — drifts from the code, easy to ignore.
- **No formal record** — rationale lives in memory and PR threads, and is lost.

## Decision

Use **Architecture Decision Records** in [`docs/adr/`](README.md) with the
[MADR](https://adr.github.io/madr/) template. ADRs are numbered, dated, and
immutable once Accepted; a decision is changed by a new superseding ADR.

## Consequences

- **Good:** rationale is versioned, reviewable, and close to the code; agents
  can read it.
- **Bad / trade-off:** small overhead per significant decision.
- **Follow-ups:** [CLAUDE.md](../../CLAUDE.md) lists when an ADR is required.

## Links

- Docs: [../README.md](../README.md)
