-- +goose Up
-- Initial schema. Run with:
--   goose -dir infra/migrations postgres "$DATABASE_URL" up
-- Follows the "postgres is enough" patterns (see docs/postgres-is-enough.md).

-- Extensions used across the template's Postgres-native features.
CREATE EXTENSION IF NOT EXISTS pg_trgm;   -- fuzzy full-text search
-- CREATE EXTENSION IF NOT EXISTS pg_cron; -- enable in prod for scheduled jobs

-- Example domain table (replace with your real domain).
CREATE TABLE widgets (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name        text NOT NULL CHECK (length(trim(name)) > 0),
    created_at  timestamptz NOT NULL DEFAULT now()
);

-- Cache as an UNLOGGED table (Redis replacement — see postgres-is-enough.md).
CREATE UNLOGGED TABLE cache (
    key         text PRIMARY KEY,
    value       jsonb NOT NULL,
    expires_at  timestamptz NOT NULL
);
CREATE INDEX cache_expires_at_idx ON cache (expires_at);

-- Analytics events (see docs/analytics.md).
CREATE TABLE analytics_events (
    id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    occurred_at  timestamptz NOT NULL DEFAULT now(),
    name         text NOT NULL,
    anon_id      uuid,
    user_id      uuid,
    props        jsonb NOT NULL DEFAULT '{}',
    path         text,
    referrer     text,
    utm          jsonb
);
CREATE INDEX analytics_events_name_time_idx ON analytics_events (name, occurred_at);
CREATE INDEX analytics_events_props_idx ON analytics_events USING gin (props);

-- +goose Down
DROP TABLE IF EXISTS analytics_events;
DROP TABLE IF EXISTS cache;
DROP TABLE IF EXISTS widgets;
