# 0005 — OpenTelemetry → Grafana Cloud

- **Status:** Accepted
- **Date:** 2026-07-06
- **Deciders:** template authors

## Context and problem statement

We need logs, metrics, and traces for Go services and Next.js apps, cheaply, and
without locking application code to a vendor.

## Decision drivers

- Vendor-neutral instrumentation (swap backends without code changes).
- Free tier sufficient for small projects; no infra to operate.
- Correlated signals (a request → its spans → its logs).

## Considered options

- **OTel → Grafana Cloud free tier** — standard instrumentation, hosted
  logs/metrics/traces, generous free allowance, nothing to run.
- **OTel → self-hosted Grafana LGTM** — free + full control, but you operate it.
- **Sentry only** — great errors, but not full three-signal observability.
- **A proprietary APM SDK** — easy, but couples code to one vendor.

## Decision

Instrument everything with **OpenTelemetry** (Go + Node SDKs), export via OTLP
to **Grafana Cloud's free tier**. Endpoint/auth are environment variables, so the
backend is swappable (self-hosted LGTM or another OTLP vendor) with zero code
change.

## Consequences

- **Good:** no vendor lock-in at the code layer, no observability infra to run,
  free at small scale, correlated signals via shared trace IDs.
- **Bad / trade-off:** free-tier retention/volume limits; OTel setup boilerplate
  (encapsulated in a `telemetry` package/module).
- **Follow-ups:** dashboards/alerts as code in `infra/grafana/`.

## Links

- Docs: [../observability.md](../observability.md)
