---
description: Grill a fuzzy idea into an OpenSpec change proposal with testable ACs
argument-hint: <short description of the idea>
---

You are running the **/spec** step of this repo's spec-driven workflow
(see `docs/agentic-workflow.md` and `openspec/README.md`). The idea:

> $ARGUMENTS

**Do not write code.** Produce a change proposal. Steps:

1. **Grill first.** The idea is probably underspecified. Interrogate it in one
   focused batch at a time (prefer the AskUserQuestion tool). Cover, at minimum:
   - the user problem and who has it;
   - scope boundaries and explicit **non-goals**;
   - the data model / entities touched (remember: Postgres is the only
     datastore — ADR 0003);
   - failure modes and edge cases;
   - what "done" means — the observable outcomes.
   Keep going until the acceptance criteria would be unambiguous. Don't invent
   requirements the user didn't ask for; surface options and let them choose.

2. **Pick a change id** — short, kebab-case, stable (e.g. `widgets-search`).

3. **Write the proposal** at `openspec/changes/<id>/`:
   - `proposal.md` from `openspec/changes/templates/proposal.md`
   - one or more spec deltas at `specs/<capability>/spec.md` from
     `openspec/changes/templates/spec-delta.md`, each requirement having
     **scenarios** and **acceptance criteria** with stable, capability-namespaced
     ids `AC-<capability>-<n>` (e.g. `AC-widgets-3`) — `<capability>` is the
     spec's capability directory, and ids must be globally unique (a bare `AC-1`
     fails CI). Every AC must be observable and testable and name the test(s)
     that will cover it.
   - `tasks.md` is left for `/plan` (or stub the AC checklist now).

4. **Validate**: run `node scripts/validate-specs.mjs`. Fix any errors.

5. Summarize the proposal and the open questions (if any) for the user, and tell
   them the next step is `/plan <id>`.
