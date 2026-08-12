# 0003 — Postgres is enough (one datastore)

- **Status:** Accepted
- **Date:** 2026-07-06
- **Deciders:** template authors

## Context and problem statement

Backends typically accrete specialized systems — Redis for cache/queues, Kafka
for pub/sub, Elasticsearch for search, a separate scheduler for cron. Each adds
cost, operational burden, a failure mode, and a thing to secure and back up.
For small-to-medium projects this is mostly avoidable.

## Decision drivers

- Cheap or free to run for small projects.
- Minimize moving parts and operational surface.
- Transactional integrity across "app data" and "infrastructure data" (e.g.
  enqueue a job in the same transaction as the row that triggers it).

## Considered options

- **Best-of-breed per concern** (Redis + Kafka + ES + scheduler) — maximum
  capability, maximum cost/complexity.
- **Postgres for everything it reasonably can** — jobs, cache, search, pub/sub,
  cron, analytics — reach past it only with evidence.

## Decision

**Postgres is the only datastore by default.** Specifically:

- Jobs/queues → River / `FOR UPDATE SKIP LOCKED`
- Cache & rate-limit → UNLOGGED tables
- Full-text search → `tsvector` + `pg_trgm`
- Pub/sub → `LISTEN`/`NOTIFY` (+ outbox for durability)
- Cron → `pg_cron` / River scheduling
- Analytics → events table + Grafana

Adding another datastore requires a superseding/related ADR that cites measured
need.

## Consequences

- **Good:** dramatically lower cost and ops; transactional guarantees across
  concerns; one thing to learn, secure, back up, monitor.
- **Bad / trade-off:** ceilings on extreme throughput/search-relevance/latency;
  a single system to scale carefully (connection pooling, vacuum, indexing).
- **Follow-ups:** [postgres-is-enough.md](../postgres-is-enough.md) documents the
  patterns; "when it's not enough" lists the measured exits.

## Links

- Docs: [../postgres-is-enough.md](../postgres-is-enough.md),
  [../analytics.md](../analytics.md)
