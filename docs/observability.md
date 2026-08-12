# Observability

One pipeline, vendor-neutral instrumentation: **[OpenTelemetry]** everywhere,
exported to **Grafana Cloud's free tier** (logs, metrics, traces in one place).
Because instrumentation is OTel, the backend is swappable — self-hosted Grafana
LGTM or another OTLP vendor — without touching app code. See ADR
[0005](adr/0005-observability-otel-grafana.md).

[OpenTelemetry]: https://opentelemetry.io

## The three signals

| Signal | Go (`services/*`) | TS (`apps/*`) | Backend |
|---|---|---|---|
| Traces | `go.opentelemetry.io/otel` SDK, auto-instrument `net/http` + `pgx` | `@opentelemetry/sdk-node` + Next instrumentation hook | Grafana Cloud Tempo |
| Metrics | OTel meter (RED: rate, errors, duration) | OTel meter | Grafana Cloud Mimir |
| Logs | structured `slog` → OTLP | `pino` → OTLP | Grafana Cloud Loki |

All three share **trace/span IDs**, so a slow web request links to the API span
to the SQL query to the log line.

## How it's wired

Each binary/app initializes an OTLP exporter pointed at
`OTEL_EXPORTER_OTLP_ENDPOINT` with auth via `OTEL_EXPORTER_OTLP_HEADERS`
(Grafana Cloud token). These are environment variables — no code change to move
backends.

```
OTEL_SERVICE_NAME=api
OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp-gateway-<region>.grafana.net/otlp
OTEL_EXPORTER_OTLP_HEADERS=Authorization=Basic <base64 instanceID:token>
OTEL_RESOURCE_ATTRIBUTES=deployment.environment=production
```

Locally, point the same variables at an OTel Collector in `docker-compose.yml`,
or set `OTEL_TRACES_EXPORTER=console` to print spans to stdout.

## What to instrument

- **Every inbound request** and **every job** gets a span. HTTP and pgx
  auto-instrumentation cover most of it; add spans around meaningful business
  operations.
- **RED metrics** per endpoint/job: request Rate, Error count, Duration
  histogram. These drive the default dashboards and alerts.
- **Structured logs** only — `slog`/`pino` with key-value fields, never
  `fmt.Println`. Logs carry the active `trace_id`.

## Dashboards & alerts (as code)

Grafana dashboards and alert rules live in `infra/grafana/` as JSON/YAML and are
provisioned via the Grafana API from CI — same "no click-ops" rule. Start with:

- **Service overview** (RED per service).
- **Database** (connections, slow queries, cache hit ratio, job queue depth).
- **SLO burn-rate alerts** on error rate and p99 latency.

## Health & readiness

Every service exposes `/healthz` (liveness) and `/readyz` (readiness — checks
the DB). Fly uses these for health checks and zero-downtime deploys.
