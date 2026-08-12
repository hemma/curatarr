# services/api

The example Go service. A single static binary: thin `cmd/`, logic in
`internal/`. Replace the `widgets` domain with your own. See
[docs/guidelines/go.md](../../docs/guidelines/go.md) and
[docs/architecture.md](../../docs/architecture.md).

## Layout

```
cmd/api/main.go        entrypoint — wires config, deps, HTTP server, shutdown
internal/
  httpapi/             router, handlers, health/readiness probes
  widgets/             example domain: type + Repository port + Service
```

## Run

```bash
go run ./cmd/api            # serves on :8080 (ADDR env to override)
curl localhost:8080/healthz # -> ok
curl localhost:8080/readyz  # -> {"status":"ready"}
```

With Postgres for a real deployment:

```bash
docker compose up -d                         # from repo root
goose -dir ../../infra/migrations postgres "$DATABASE_URL" up
```

## Test

```bash
go test ./...                    # unit
go test -race -cover ./...       # with the race detector + coverage
go test -tags=integration ./...  # integration (testcontainers Postgres; needs Docker)
golangci-lint run                # lint
```

Coverage is gated at ≥80% for `internal/**` in CI (`cmd/` is excluded — it's
thin wiring exercised by integration/e2e). See
[docs/testing.md](../../docs/testing.md).

## Configuration

Reads config from the environment (12-factor). See
[`.env.example`](../../.env.example) for the full list.

| Var | Purpose | Default |
|---|---|---|
| `ADDR` | Listen address | `:8080` |
| `DATABASE_URL` | Postgres connection string | — (required in prod) |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Traces/metrics/logs target | — |
| `OTEL_SERVICE_NAME` | Service name in telemetry | `api` |

## Deploy

Containerized via [`Dockerfile`](Dockerfile) (distroless static image),
deployed to Fly.io with [`infra/fly/api.fly.toml`](../../infra/fly/api.fly.toml)
from CI. See [docs/deployment.md](../../docs/deployment.md).

## Adding a capability

Don't hand-write features — drive them through the spec workflow: `/spec` →
`/plan` → `/implement` → `/verify`. See
[docs/agentic-workflow.md](../../docs/agentic-workflow.md).
