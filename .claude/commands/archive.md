---
description: Fold a completed change into current truth and archive it
argument-hint: <change-id>
---

You are running the **/archive** step for change:

> $ARGUMENTS

This folds the shipped change into `openspec/specs` (current truth) and moves it
to `openspec/changes/archive/`. The `archive-specs` workflow does the mechanical
parts on merge, but ADDED requirements aside, **MODIFIED/REMOVED requirements
need your judgment** — that's what this command is for.

1. Confirm the change is complete: every checkbox in
   `openspec/changes/$ARGUMENTS/tasks.md` is checked.
2. For each spec delta `openspec/changes/$ARGUMENTS/specs/<capability>/spec.md`:
   - **ADDED** requirements → add them to
     `openspec/specs/<capability>/spec.md` (create the file if the capability is
     new).
   - **MODIFIED** requirements → carefully update the matching requirement in
     current truth so it reads as the new steady state (no delta markers).
   - **REMOVED** requirements → delete them from current truth.
   The result in `openspec/specs` must describe the system as it now *is*, with
   no ADDED/MODIFIED/REMOVED markers.
3. Move the change dir to `openspec/changes/archive/<YYYY-MM-DD>-$ARGUMENTS`.
4. Run `node scripts/validate-specs.mjs` to confirm current truth is well-formed.
5. Commit: `chore(specs): archive $ARGUMENTS into current truth`.
