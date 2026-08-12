# Spec delta: <capability>

> This file is a **delta** to `openspec/specs/<capability>/spec.md`. On
> `/archive` it is merged into current truth. Use `ADDED` / `MODIFIED` /
> `REMOVED` markers so the archive step knows how to fold it in.
>
> Give every AC a capability-namespaced id `AC-<capability>-<n>` (e.g.
> `AC-widgets-3`) — replace `<capability>` below with this spec's capability
> name. Ids must be globally unique; the CI gates reject a bare `AC-1`.

## ADDED Requirement: <requirement name>

<One sentence: what must be true.>

### Scenario: <situation>

- **AC-<capability>-1** — Given <precondition>, when <action>, then <observable outcome>.
  _(test: <path/to/test>)_
- **AC-<capability>-2** — Given <precondition>, when <action>, then <observable outcome>.
  _(test: <path/to/test>)_

## MODIFIED Requirement: <existing requirement name>

<What changes about it.>

### Scenario: <situation>

- **AC-<capability>-3** — Given …, when …, then …. _(test: <path>)_

<!-- ## REMOVED Requirement: <name>  — with a one-line reason -->
