# Postgres is enough

Inspired by <https://postgresisenough.dev/>. The premise: for most small-to-
medium projects, PostgreSQL alone replaces a stack of specialized systems. Each
extra system you _don't_ run is money saved, a failure mode avoided, and a thing
you don't have to learn, secure, back up, and monitor.

This template commits to Postgres for **all** of the following, and adding an
alternative datastore requires an [ADR](adr/0003-postgres-is-enough.md).

## Background jobs & queues → River / `SKIP LOCKED`

Instead of Redis + Sidekiq/BullMQ, use **[River](https://riverqueue.com/)** (Go,
Postgres-backed) for durable background jobs with retries, scheduling, and a UI.
The core pattern under the hood:

```sql
-- Claim the next job without blocking other workers
SELECT * FROM jobs
WHERE state = 'available' AND run_at <= now()
ORDER BY priority, run_at
FOR UPDATE SKIP LOCKED
LIMIT 1;
```

Transactional enqueue is the superpower: a job and the row that triggered it
commit together, so you can never enqueue work for a row that rolled back.

## Cache & rate-limiting → unlogged tables

Instead of Redis for caching, use an **UNLOGGED** table (no WAL, fast, dropped
on crash — exactly cache semantics):

```sql
CREATE UNLOGGED TABLE cache (
  key        text PRIMARY KEY,
  value      jsonb NOT NULL,
  expires_at timestamptz NOT NULL
);
```

Rate-limiting is a counter row with a windowed key and an atomic
`INSERT ... ON CONFLICT ... DO UPDATE`. Good enough well past your first real
traffic; revisit only with data.

## Full-text search → `tsvector` + `pg_trgm`

Instead of Elasticsearch/Meilisearch:

```sql
ALTER TABLE articles ADD COLUMN search tsvector
  GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || body)) STORED;
CREATE INDEX articles_search_idx ON articles USING gin(search);
-- fuzzy / typo-tolerant matching:
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX articles_title_trgm ON articles USING gin(title gin_trgm_ops);
```

## Pub/sub → `LISTEN` / `NOTIFY`

Instead of a message broker for in-app fan-out:

```sql
NOTIFY events, '{"type":"widget.created","id":"..."}';
```

Workers `LISTEN events;` and react. For guaranteed delivery, pair NOTIFY with a
durable outbox table (NOTIFY to wake, table for the payload of record).

## Scheduled jobs (cron) → `pg_cron`

Instead of a separate scheduler or a always-on cron container:

```sql
CREATE EXTENSION IF NOT EXISTS pg_cron;
SELECT cron.schedule('nightly-cleanup', '0 3 * * *',
  $$DELETE FROM cache WHERE expires_at < now()$$);
```

River also schedules recurring jobs in-app; use whichever keeps the logic
closest to where it belongs.

## Analytics → events table + Grafana

Analytics events are just rows (see [analytics.md](analytics.md)). Grafana reads
Postgres directly for dashboards. No separate analytics pipeline.

## When Postgres is NOT enough

Be honest about the edges. Reach past Postgres (with an ADR) when you hit, and
can _measure_, one of:

- Sustained high-throughput streaming/event volume that overwhelms a single
  writer → maybe Kafka/Redpanda.
- Full-text/vector search at a scale or relevance bar Postgres can't meet →
  dedicated search/vector DB.
- A genuine need for sub-millisecond cache at high concurrency → Redis.

The rule is **measure first**. The default is: it's enough.
