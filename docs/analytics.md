# Analytics

Analytics is **events in Postgres, visualized in Grafana**. No third-party
analytics vendor, no separate pipeline — consistent with "postgres is enough"
and with the observability stack you already run. You own the data and can query
it with SQL. See ADR [0003](adr/0003-postgres-is-enough.md).

## The event model

A single append-only table:

```sql
CREATE TABLE analytics_events (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  name        text NOT NULL,          -- e.g. 'signup.completed'
  anon_id     uuid,                   -- cookieless visitor id
  user_id     uuid,                   -- null until identified
  props       jsonb NOT NULL DEFAULT '{}',
  -- context
  path        text,
  referrer    text,
  utm         jsonb
);
CREATE INDEX ON analytics_events (name, occurred_at);
CREATE INDEX ON analytics_events USING gin (props);
```

Events are emitted server-side from Go/Next (so they can't be blocked by
ad-blockers and never carry PII you didn't choose). Emit is a plain insert;
batch through the River job queue if volume warrants.

## Privacy by default

- Cookieless `anon_id` (rotating/hashed), no cross-site tracking.
- Only the `props` you explicitly set are stored — no automatic PII capture.
- A retention `pg_cron` job trims raw events past your retention window after
  they're rolled up.

## Rollups

Nightly `pg_cron` (or a River scheduled job) rolls raw events into daily
aggregates for fast dashboards:

```sql
CREATE TABLE analytics_daily (
  day        date NOT NULL,
  name       text NOT NULL,
  count      bigint NOT NULL,
  uniques    bigint NOT NULL,
  PRIMARY KEY (day, name)
);
```

## Dashboards

Grafana connects to Postgres as a data source and charts funnels, retention, and
KPIs directly from `analytics_events` / `analytics_daily`. Dashboards live as
code in `infra/grafana/` alongside the observability dashboards, so product
analytics and system health sit side by side.

## When to reach for a dedicated tool

If you need session replay, visual funnel builders for non-engineers, or
experiment/feature-flag tooling, revisit with an ADR (PostHog is the usual next
step). Until then, SQL + Grafana is enough.
