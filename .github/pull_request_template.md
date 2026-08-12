<!--
PRs that change app/service behavior must reference an active OpenSpec change.
Docs/chore PRs: add the 'docs' or 'chore' label instead.
-->

## Summary

<!-- What and why, in a sentence or two. -->

## Change

- **Change id:** <!-- e.g. widgets-search — must match openspec/changes/<id>/ -->
  `Change: <id>`
- Link: `openspec/changes/<id>/proposal.md`

## Acceptance criteria

<!-- Copy the AC checklist from tasks.md. All must be checked before merge. -->
- [ ] AC-<capability>-… covered by a passing test

## Checklist

- [ ] Tests added/updated (unit + integration; e2e if user-facing)
- [ ] Lint/format clean (Biome / golangci-lint)
- [ ] Coverage gate met
- [ ] Docs/ADR updated if a decision changed
- [ ] `node scripts/validate-specs.mjs` and AC traceability pass
