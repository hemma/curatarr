# Documentation

The reasoning and conventions behind this template. Start with
[architecture.md](architecture.md).

## Operating a project

- **[bootstrap-checklist.md](bootstrap-checklist.md)** — the manual setup steps
  (accounts, tokens, secrets) to stand up a new project
- **[../PROJECT.md](../PROJECT.md)** — the per-project record of what
  accounts/resources back it (fill in during bootstrap)
- **[teardown.md](teardown.md)** — bring a project fully down

## Map

- **[architecture.md](architecture.md)** — the whole system and its principles
- **[postgres-is-enough.md](postgres-is-enough.md)** — one DB for jobs, cache,
  search, pub/sub, cron, analytics
- **[agentic-workflow.md](agentic-workflow.md)** — spec-driven development with
  Claude (the "grill me" + OpenSpec pipeline)
- **[deployment.md](deployment.md)** — Fly.io, everything as code
- **[observability.md](observability.md)** — OpenTelemetry → Grafana Cloud
- **[analytics.md](analytics.md)** — events in Postgres, dashboards in Grafana
- **[testing.md](testing.md)** — the pyramid and the coverage gates
- **[security.md](security.md)** — scanning + Renovate

## Guidelines

- **[guidelines/code-style.md](guidelines/code-style.md)** — formatting, linting
- **[guidelines/go.md](guidelines/go.md)** — Go conventions
- **[guidelines/typescript.md](guidelines/typescript.md)** — TS/Next conventions
- **[guidelines/git-and-commits.md](guidelines/git-and-commits.md)** — branches,
  Conventional Commits, PRs

## Decisions

- **[adr/](adr/README.md)** — Architecture Decision Records (MADR). Every choice
  above is recorded and dated here.
