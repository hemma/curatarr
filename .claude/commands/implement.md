---
description: Implement an approved change, one task at a time, tests included
argument-hint: <change-id>
---

You are running the **/implement** step for change:

> $ARGUMENTS

Read `openspec/changes/$ARGUMENTS/{proposal.md,tasks.md}` and the spec delta(s).
Then work through `tasks.md` **one task at a time**:

- Follow the repo conventions: `CLAUDE.md`, `docs/guidelines/go.md`,
  `docs/guidelines/typescript.md`, `docs/guidelines/code-style.md`.
- Go services: thin `cmd/`, logic in `internal/`, pgx for data, OTel spans on
  handlers/jobs. TS: Next App Router, server components by default, zod at the
  edge.
- **Write the test with (or before) the code.** Each acceptance criterion needs
  at least one test that references its `AC-<capability>-<n>` id (the
  traceability gate looks for it). Add unit + integration (testcontainers
  Postgres) coverage; add an
  e2e for user-facing flows.
- Respect "Postgres is enough" — don't add another datastore/dependency without
  an ADR.
- After each task: run the relevant tests + linters, then **check the task off**
  in `tasks.md`, and check its AC(s) once a passing test exists.
- Commit per task using Conventional Commits, with `Change: $ARGUMENTS` in the
  body.

When all tasks are done, run `node scripts/check-ac-traceability.mjs` and tell
the user the next step is `/verify $ARGUMENTS`.
