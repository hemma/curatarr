---
description: Verify a change — run the pyramid and prove every AC is exercised
argument-hint: <change-id>
---

You are running the **/verify** step for change:

> $ARGUMENTS

Run the full verification and report results honestly (show real output; if
something fails, say so):

1. **Lint/format:** `npm run lint:ci` and `golangci-lint run` (in `services/*`).
2. **Types:** `npm run typecheck`.
3. **Tests + coverage:**
   - `cd services/api && go test -race -coverprofile=coverage.out ./...`
   - `go test -tags=integration ./...` (needs Docker for testcontainers)
   - `npm run test:coverage`
   - `npm run e2e` if user-facing behavior changed.
4. **Spec gates:** `node scripts/validate-specs.mjs` and
   `node scripts/check-ac-traceability.mjs`.
5. **AC review:** for each `AC-<capability>-<n>` in the change, confirm a test actually
   asserts the behavior (not just that the id string appears). Confirm every AC
   checkbox in `tasks.md` is checked.

If anything fails, fix it (or hand back a precise diagnosis). When green,
summarize coverage + AC status and tell the user the change is ready to open a
PR; on merge, `/archive $ARGUMENTS` folds it into current truth (or the
archive-specs workflow does it automatically).
