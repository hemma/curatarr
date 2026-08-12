# OpenSpec — the spec-driven convention

This directory is the **source of truth for what the system does** and **what
we're changing**. It follows the
[OpenSpec](https://github.com/Fission-AI/OpenSpec) convention, implemented
natively for Claude Code (no external CLI needed). See
[docs/agentic-workflow.md](../docs/agentic-workflow.md) for the full workflow
and ADR [0007](../docs/adr/0007-spec-driven-openspec-convention.md) for why.

## Two kinds of thing

```
openspec/
├── project.md      # durable context about THIS project (for agents)
├── specs/          # CURRENT TRUTH — how the system behaves today
│   └── <capability>/spec.md
└── changes/        # PROPOSED changes, in flight
    ├── templates/  # proposal / tasks / spec-delta templates
    ├── <change-id>/
    │   ├── proposal.md          # why + what changes
    │   ├── tasks.md             # ordered, checkbox tasks
    │   └── specs/<capability>/spec.md   # the DELTA to current truth
    └── archive/    # merged changes (kept for history)
```

- **`specs/`** describes the system as it *is*. It is only ever updated by
  archiving a merged change. Agents read it to understand current behavior.
- **`changes/<id>/`** describes a proposed change: the rationale, the tasks, and
  a **spec delta** (the specific requirements/ACs being added or modified).

## The lifecycle

| Command | Does |
|---|---|
| `/spec <idea>` | Grills the idea into `proposal.md` + spec delta with **ACs** |
| `/plan <id>` | Writes `tasks.md` from the proposal |
| `/implement <id>` | Builds tasks, writing tests; checks tasks off |
| `/verify <id>` | Runs the pyramid; confirms every AC is exercised |
| `/archive <id>` | Folds the delta into `specs/`; moves change to `archive/` |

## Anatomy of a spec (current truth or delta)

A capability spec is a set of **requirements**, each with **scenarios** and
**acceptance criteria**. ACs are the testable contract:

```markdown
## Requirement: Widgets can be created

### Scenario: authenticated create
- **AC-widgets-1** — Given an authenticated `POST /widgets` with a valid body,
  the API responds `201` with the created widget. _(test: internal/widgets/create_test.go)_
- **AC-widgets-2** — Given a missing `name`, the API responds `422` and writes no
  row. _(test: internal/widgets/create_test.go)_

### Scenario: unauthenticated create
- **AC-widgets-3** — Given no auth, the API responds `401` and writes no row.
  _(test: internal/widgets/auth_test.go)_
```

### AC ids are capability-namespaced

Every AC has a stable id of the form **`AC-<capability>-<n>`** — e.g.
`AC-widgets-3`, `AC-hitl-1`, `AC-console-5`. The `<capability>` prefix is the
spec's capability directory name (kebab-case, lowercase); `<n>` is a plain
integer that increments within that capability.

This is deliberately what mature spec systems converge on, because it is both:

- **Locally readable** — you can tell at a glance which capability an id belongs
  to (`AC-hitl-3` is obviously the human-in-the-loop spec), and
- **Globally unique** — no two changes ever collide on a bare `AC-1`.

Global uniqueness closes a real hole: with numbers alone, a test that references
`AC-1` "covers" *every* `AC-1` in the repo, so one change's test could vacuously
satisfy an unrelated change's acceptance criterion. Namespacing removes that
permanently — an id maps to exactly one criterion.

The CI gates match ids with the regex `AC-[a-z-]+-\d+`; a bare `AC-1` is no
longer a valid id and will fail validation.

### AC rules (enforced by CI)

- Every AC has a stable, capability-namespaced id `AC-<capability>-<n>`, unique
  across the whole repo.
- Every AC is **observable and testable** and names its covering test(s).
- `scripts/validate-specs.mjs` checks structure; every active change needs a
  proposal, tasks, and ≥1 AC.
- `scripts/check-ac-traceability.mjs` checks each AC id appears in a test file.
- All AC checkboxes in `tasks.md` must be checked before merge.

## A change id

Short, kebab-case, stable: `widgets-search`, `signup-magic-link`. It names the
change directory and is referenced in commits (`Change: widgets-search`).

See [`changes/example-widgets/`](changes/example-widgets/) for a full worked
example and [`specs/example/`](specs/example/spec.md) for what archived truth
looks like.
