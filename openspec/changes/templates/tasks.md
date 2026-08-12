# Tasks: <change title>

- **Change id:** <kebab-case-id>

Ordered, small, individually verifiable. Each task references the AC(s) it
advances. **All checkboxes must be checked before merge** (CI enforces this).

## Acceptance criteria checklist

Mirror every AC from the spec delta here; check when a passing test exists.
AC ids are `AC-<capability>-<n>` (prefix = the spec's capability directory).

- [ ] **AC-<capability>-1** — <one-line restatement> — _(test: <path>)_
- [ ] **AC-<capability>-2** — <one-line restatement> — _(test: <path>)_

## Implementation tasks

- [ ] 1. <task> — advances AC-<capability>-1
- [ ] 2. <task> — advances AC-<capability>-1, AC-<capability>-2
- [ ] 3. Add/adjust migration (expand/contract) — _(if schema changes)_
- [ ] 4. Instrument with OTel (spans + RED metrics)
- [ ] 5. Tests: unit + integration (+ e2e if user-facing)

> **Do not add an "archive on merge" task.** Folding the delta into
> `openspec/specs` is automation-owned: `scripts/archive-changes.mjs` runs on
> merge to `main` and archives the change *once every box in this file is
> checked*. A "run /archive on merge" checkbox can never be legitimately ticked
> before merge, so leaving it unchecked would block the very automation it
> describes (and checking it would claim you did something that only happens
> after merge). Leave archiving to the workflow.

## Definition of done

- [ ] All ACs above checked, each backed by a passing test
- [ ] `npm run lint` / `golangci-lint run` clean
- [ ] Coverage gate met
- [ ] `node scripts/validate-specs.mjs` and AC traceability pass
- [ ] Docs/ADR updated if a decision changed
