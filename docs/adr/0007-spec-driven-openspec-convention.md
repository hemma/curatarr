# 0007 — Spec-driven development with the OpenSpec convention

- **Status:** Accepted
- **Date:** 2026-07-06
- **Deciders:** template authors

## Context and problem statement

The template is built *with* an agent (Claude). Agentic coding fails when the
intent is fuzzy: the agent guesses, drifts, and produces plausible-but-wrong
code. We need a workflow that forces clarity **before** code and keeps a durable,
machine-readable record of how the system is supposed to behave.

## Decision drivers

- Force ambiguity out of a request before implementation ("grill me first").
- Keep an always-accurate description of current behavior for agents to rely on.
- Enforce acceptance criteria automatically, tied to tests.
- Native to Claude Code (slash commands), no heavy external dependency.

## Considered options

- **OpenSpec convention, Claude-Code-native** — adopt OpenSpec's structure
  (`specs/` = current truth, `changes/` = proposals with ACs), wired to slash
  commands and a "grill me" intake; no external CLI dependency.
- **Real OpenSpec CLI** — same convention but depend on the upstream npm tool.
- **Fully custom spec pipeline** — max control, more to build/maintain.
- **No formal specs** — fastest to start, but agentic drift and no AC gating.

## Decision

Adopt the **OpenSpec convention, implemented natively for Claude Code**:
`openspec/specs/` (current truth) + `openspec/changes/<id>/` (proposal + tasks +
spec delta with ACs), driven by `/spec /plan /implement /verify /archive` slash
commands. A "grill me" intake turns fuzzy ideas into testable ACs. CI validates
spec structure, requires a spec for feature PRs, checks ACs are checked off,
enforces AC↔test traceability, and archives merged deltas into current truth.

## Consequences

- **Good:** intent is explicit before code; current behavior is documented and
  agent-readable; ACs are enforced automatically; low external dependency.
- **Bad / trade-off:** process overhead per feature (mitigated: trivial changes
  are exempt); we maintain the small validator scripts ourselves.
- **Follow-ups:** [agentic-workflow.md](../agentic-workflow.md),
  [openspec/README.md](../../openspec/README.md), `scripts/validate-specs.mjs`,
  `scripts/check-ac-traceability.mjs`.

## Links

- Docs: [../agentic-workflow.md](../agentic-workflow.md)
