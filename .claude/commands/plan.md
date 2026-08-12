---
description: Turn an approved change proposal into an ordered task list
argument-hint: <change-id>
---

You are running the **/plan** step. Change id:

> $ARGUMENTS

1. Read `openspec/changes/$ARGUMENTS/proposal.md` and its spec delta(s).
2. Write `openspec/changes/$ARGUMENTS/tasks.md` from
   `openspec/changes/templates/tasks.md`:
   - Mirror **every** acceptance criterion into the AC checklist (unchecked),
     each naming the test file that will cover it.
   - Break the work into small, individually verifiable **implementation
     tasks**, ordered, each referencing the AC(s) it advances.
   - Include tasks for: migrations (expand/contract if schema changes), OTel
     instrumentation, and the test layers (unit + integration, e2e if
     user-facing).
3. Keep tasks small enough that each maps to one focused commit.
4. Run `node scripts/validate-specs.mjs`.
5. Summarize the plan and tell the user the next step is `/implement $ARGUMENTS`.
