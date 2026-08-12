# Tasks: Example widgets capability

- **Change id:** example-widgets

## Acceptance criteria checklist

- [x] **AC-widgets-1** — valid create returns a widget with id + name — _(test: services/api/internal/widgets/service_test.go)_
- [x] **AC-widgets-2** — empty name returns validation error, stores nothing — _(test: services/api/internal/widgets/service_test.go)_
- [x] **AC-widgets-3** — list returns created widgets — _(test: services/api/internal/widgets/service_test.go)_

## Implementation tasks

- [x] 1. Define `Widget`, `Repository`, and `Service` in `internal/widgets`
- [x] 2. Implement create with validation — advances AC-widgets-1, AC-widgets-2
- [x] 3. Implement list — advances AC-widgets-3
- [x] 4. In-memory repository for tests; pgx repository pattern documented
- [x] 5. Unit tests referencing AC ids
- [x] 6. Fold spec delta into `openspec/specs/widgets`

## Definition of done

- [x] All ACs checked, each backed by a passing test
- [x] Lint clean
- [x] Coverage gate met
- [x] Spec validation + AC traceability pass
