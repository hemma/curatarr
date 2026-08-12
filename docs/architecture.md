# Architecture

This template is a **monorepo** that produces two kinds of deployable: **Go
services** and **TypeScript (Next.js) web apps**, backed by **a single
PostgreSQL database**, deployed to **Fly.io** entirely from CI, and observed
through **OpenTelemetry** into **Grafana Cloud**.

The guiding value is **fewer moving parts**: one language per layer, one
database for everything it can reasonably do, one deploy target, one telemetry
pipeline. That keeps small projects cheap (often free) to run and cheap to
reason about — which is what makes agentic, spec-driven development tractable.

## System diagram

```
                 ┌────────────────────────────────────────────┐
   Browser ─────▶│  apps/web  (Next.js, App Router)  [Fly.io]  │
                 └───────────────┬────────────────────────────┘
                                 │ HTTP / OTel
                 ┌───────────────▼────────────────────────────┐
                 │  services/api  (Go, single binary) [Fly.io] │
                 │   • HTTP handlers        • River job worker  │
                 │   • OTel traces+metrics  • LISTEN/NOTIFY     │
                 └───────────────┬────────────────────────────┘
                                 │ SQL (pgx)
                 ┌───────────────▼────────────────────────────┐
                 │  PostgreSQL  (Fly Postgres / managed)        │
                 │   tables · jobs (River) · cache (unlogged)   │
                 │   FTS (tsvector) · pub/sub (NOTIFY) · pg_cron │
                 │   analytics events                           │
                 └───────────────┬────────────────────────────┘
                                 │ OTLP
                 ┌───────────────▼────────────────────────────┐
                 │  Grafana Cloud (free): logs · metrics · traces│
                 │   + dashboards over the analytics events      │
                 └──────────────────────────────────────────────┘
```

## Layers

### `apps/` — TypeScript web
Next.js (App Router). Server Components for data-fetching, React for
interactivity. Talks to Go services over HTTP and to Postgres directly only for
read-mostly view logic when it's clearly simpler. Instrumented with the OTel web
+ Node SDKs. See [guidelines/typescript.md](guidelines/typescript.md).

### `services/` — Go
Each service is a **single static binary**: thin `cmd/<name>/main.go` wiring,
business logic in `internal/`. Services own the write side of the domain, run
background jobs (River, on Postgres), and expose HTTP/JSON. Instrumented with
OTel. See [guidelines/go.md](guidelines/go.md).

### `packages/` — shared TS
Cross-app TypeScript: shared `tsconfig`, config, and (optionally) a UI package.
Kept minimal — shared code is a liability until it's proven shared.

### The database
One Postgres. It is the queue, the cache, the search index, the pub/sub bus, the
scheduler, and the analytics store. See
[postgres-is-enough.md](postgres-is-enough.md) for exactly how, and the ADR
[0003](adr/0003-postgres-is-enough.md) for why.

### `infra/` — deployment as code
`fly.toml` per deployable and SQL migrations (goose). Nothing about production
exists only in a web console. See [deployment.md](deployment.md).

## Cross-cutting concerns

| Concern | Where it lives | Doc |
|---|---|---|
| Specs & ACs | `openspec/` | [agentic-workflow.md](agentic-workflow.md) |
| Observability | OTel SDKs + `infra` config | [observability.md](observability.md) |
| Analytics | `analytics_events` table + Grafana | [analytics.md](analytics.md) |
| Testing | co-located + `e2e/` | [testing.md](testing.md) |
| Security | CI workflows + Renovate | [security.md](security.md) |
| Code style | Biome / golangci-lint | [guidelines/code-style.md](guidelines/code-style.md) |

## Design principles

1. **Boring by default.** Prefer the well-trodden path; spend novelty budget on
   the product, not the platform.
2. **One database.** Adding a datastore requires an ADR.
3. **Everything as code.** If it affects production, it's a file in the repo.
4. **The spec is the source of truth**, `openspec/specs` is the current state
   of the world; code implements it.
5. **Automate the guardrails.** Style, tests, specs, security, and deploys are
   enforced by CI, not by discipline.

See the [ADR index](adr/README.md) for the reasoning behind each choice.
