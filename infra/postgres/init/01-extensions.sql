-- Enable extensions locally so dev matches prod. In production these are
-- enabled via migrations / Fly Postgres config. See docs/postgres-is-enough.md.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
-- pg_cron requires shared_preload_libraries; enable in a real deployment.
