# Agentic, spec-driven development

This is the heart of the template: **how you and Claude turn ideas into shipped,
tested features.** It blends a "grill me first" intake with the
[OpenSpec](https://github.com/Fission-AI/OpenSpec) convention, adapted to be
native to Claude Code (no external CLI required).

The rule from [CLAUDE.md](../CLAUDE.md): **no non-trivial change starts as
code.** It starts as a change proposal with **testable acceptance criteria**.

## The pipeline

```
 idea ──/spec──▶ proposal + ACs ──/plan──▶ tasks ──/implement──▶ code+tests
                                                                     │
                                        current truth ◀──/archive── /verify
```

| Step | Slash command | Output |
|---|---|---|
| 1. Grill | `/spec <idea>` | `openspec/changes/<id>/proposal.md` + spec deltas with ACs |
| 2. Plan | `/plan <id>` | `openspec/changes/<id>/tasks.md` |
| 3. Build | `/implement <id>` | code + tests, tasks checked off |
| 4. Verify | `/verify <id>` | pyramid green, every AC exercised |
| 5. Archive | `/archive <id>` | spec delta folded into `openspec/specs/` |

### 1. Grill (`/spec`)

Claude interrogates the fuzzy idea into something buildable — **one focused
batch of questions at a time**, covering: the user problem, scope, non-goals,
data model, failure modes, and the definition of done. The output is a
`proposal.md` (why + what changes) and one or more **spec deltas** listing
requirements and **acceptance criteria**.

An acceptance criterion is **observable and testable** and carries a stable,
capability-namespaced ID — `AC-<capability>-<n>` (e.g. `AC-widgets-2`):

> **AC-widgets-2** — Given a widget with `status = archived`, `GET /widgets/:id`
> returns `410 Gone`. _(test: `services/api/internal/widgets/get_test.go`)_

The `<capability>` prefix keeps the id locally readable and globally unique — see
[openspec/README.md](../openspec/README.md#ac-ids-are-capability-namespaced).

### 2. Plan (`/plan`)

The proposal becomes an ordered `tasks.md` — small, verifiable steps, each
mapped to the ACs it advances. Tasks are checkboxes; CI reads them.

### 3. Implement (`/implement`)

Claude builds one task at a time, writing tests alongside code (tests first
where it clarifies the contract). Each finished task is checked off in
`tasks.md`. Commits use Conventional Commits and reference the change id.

### 4. Verify (`/verify`)

Runs the [test pyramid](testing.md) and
`scripts/check-ac-traceability.mjs`, which asserts **every AC ID appears in at
least one test**. An AC with no test fails the gate.

### 5. Archive (`/archive`)

On merge, the change's spec deltas are folded into `openspec/specs/` — the
**current truth** of how the system behaves — and the change moves to
`openspec/changes/archive/`. This keeps `openspec/specs/` an always-accurate
description of the shipped system.

## What CI enforces automatically

You asked for "as much as possible enforced automatically, even specs and their
ACs." Concretely, the `spec-check` workflow (see
[.github/workflows/spec-check.yml](../.github/workflows/spec-check.yml)) does:

1. **Structure validation** — `scripts/validate-specs.mjs` checks every active
   change has a well-formed `proposal.md`, `tasks.md`, and at least one spec
   delta with ≥1 acceptance criterion in the capability-namespaced
   `AC-<capability>-<n>` format.
2. **Spec-required gate** — PRs that touch `apps/**` or `services/**` must
   reference an active change directory (or carry the `chore`/`docs` label).
3. **AC checklist gate** — every AC checkbox in the referenced change must be
   checked before merge.
4. **AC ↔ test traceability** — `scripts/check-ac-traceability.mjs` ensures each
   AC ID is referenced by a test.
5. **Archive-on-merge** — the `archive` workflow folds merged spec deltas into
   `openspec/specs/`.

## Directory shape

```
openspec/
├── README.md              # the convention, in full
├── project.md             # durable project context for agents
├── specs/                 # CURRENT TRUTH — one dir per capability
│   └── <capability>/spec.md
└── changes/
    ├── templates/         # proposal / tasks / spec-delta templates
    ├── <change-id>/       # an in-flight change
    │   ├── proposal.md
    │   ├── tasks.md
    │   └── specs/<capability>/spec.md   # the delta
    └── archive/           # shipped changes
```

See [openspec/README.md](../openspec/README.md) for the full convention and a
worked example.
