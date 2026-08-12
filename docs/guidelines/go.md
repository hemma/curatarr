# Go conventions

Services are **single static binaries**. Keep wiring thin and logic testable.

## Package layout

```
services/api/
├── go.mod
├── cmd/api/main.go          # entrypoint: flags/env → wire deps → run
└── internal/
    ├── config/              # env parsing
    ├── http/                # handlers, middleware, router
    ├── <domain>/            # business logic (e.g. widgets/)
    │   ├── service.go
    │   ├── repository.go    # pgx queries
    │   └── *_test.go
    ├── db/                  # pgx pool, migrations glue
    ├── jobs/                # River workers
    └── telemetry/           # OTel setup
```

- `cmd/` only wires things together; it holds no business logic.
- `internal/` prevents accidental import from other modules.
- One domain concept per package; avoid a junk-drawer `utils`.

## Idioms

- **Accept interfaces, return structs.** Define interfaces at the consumer.
- **`context.Context` first arg** on anything doing I/O; honor cancellation.
- **Errors:** wrap with `%w` and context; sentinel errors with `errors.Is`;
  never `panic` for expected failures.
- **`slog`** for structured logs; inject the logger, don't use the global.
- **No global state.** Dependencies are passed in (constructor injection),
  which is what makes the tests fast.
- **Database:** `pgx` with `pgxpool`; queries parameterized; use
  [sqlc](https://sqlc.dev) or hand-written repository methods, never string
  concatenation.

## Concurrency

- A goroutine's lifetime is tied to a `context`; no orphan goroutines.
- Use `errgroup` for fan-out with error propagation.
- Prefer the River job queue over ad-hoc goroutines for anything that must
  survive a restart.

## Testing

Table-driven tests, `testify/require` for fatal assertions. Integration tests
use testcontainers Postgres behind a `//go:build integration` tag. See
[testing.md](../testing.md).

## Observability

Every handler and job runs inside an OTel span. HTTP and pgx are
auto-instrumented in `telemetry`; add spans around meaningful operations and
RED metrics per endpoint.
