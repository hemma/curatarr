# Capability: Widgets

> Current truth. Describes how widgets behave in the system today. Updated only
> by archiving a merged change. This is the illustrative capability that ships
> with the template — replace it with your real domain.

## Requirement: Widgets can be created

A widget has a non-empty `name`. Creating a widget assigns it a unique id.

### Scenario: valid create

- **AC-widgets-1** — Given a valid name, when a widget is created, then it is returned
  with a non-empty id and the given name. _(test: services/api/internal/widgets/service_test.go)_

### Scenario: invalid create

- **AC-widgets-2** — Given an empty/whitespace name, when a widget is created, then a
  validation error is returned and no widget is stored.
  _(test: services/api/internal/widgets/service_test.go)_

## Requirement: Widgets can be listed

### Scenario: list after create

- **AC-widgets-3** — Given two widgets were created, when the list is requested, then
  both are returned. _(test: services/api/internal/widgets/service_test.go)_
