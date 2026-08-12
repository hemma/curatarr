# Project record

> **What this is:** the durable memory of how this project is hosted and wired —
> which accounts, which resources, which config keys. Fill it in during
> [bootstrap](docs/bootstrap-checklist.md) and keep it current. When you come
> back in six months, this is the file that tells you what you're looking at.
>
> **Never put secret _values_ here** — only names, identifiers, and links. This
> file is committed to the repo.

## Summary

| | |
|---|---|
| Project name | `CHANGEME` |
| App slug (Fly) | `CHANGEME` |
| Created | `YYYY-MM-DD` |
| Owner / primary contact | `you@example.com` |
| Status | active / paused / **torn down** (date) |

## Source & CI

| | |
|---|---|
| GitHub repo | `https://github.com/<you>/<project>` |
| Default branch | `main` |
| Branch protection | on / off |
| Renovate installed | yes / no |
| `RUN_CI` (Actions variable) | unset = CI on. Set to `false` to skip all PR checks (save Actions minutes) and gate locally with `npm run ci` — see CLAUDE.md "Turning CI off". |

## Hosting — Fly.io

| | |
|---|---|
| Account / login | `<which account>` |
| Org | `<org slug>` |
| Region(s) | `arn` |
| API app | `<app-slug>-api` — https://\<app-slug\>-api.fly.dev |
| Web app | `<app-slug>-web` — https://\<app-slug\>-web.fly.dev |
| Postgres app | `<app-slug>-db` |
| Preview apps | `<app-slug>-{api,web}-pr-<n>` (ephemeral) |
| Dashboard | https://fly.io/apps |

## Database

| | |
|---|---|
| Engine | Postgres (Fly Postgres) |
| App name | `<app-slug>-db` |
| Extensions enabled | `pg_trgm` (+ `pg_cron` if used) |
| Backups | Fly automatic snapshots / other |
| Migrations | goose, `infra/migrations/` |

## Observability — Grafana Cloud

| | |
|---|---|
| Account / login | `<which account>` |
| Stack name | `<stack>` |
| URL | `https://<stack>.grafana.net` |
| Signals | logs (Loki) · metrics (Mimir) · traces (Tempo) |
| Dashboards as code | `infra/grafana/` (if used) |

## Domains / DNS

| | |
|---|---|
| Web domain | `<none yet>` |
| DNS provider | `<provider>` |
| TLS | Fly-managed certs |

## Config keys set in GitHub

> Names only — values live in GitHub, never here. See
> [deployment.md](docs/deployment.md) for the `APP_SECRET_*` / `APP_VAR_*`
> convention.

**`production` environment:**
- [ ] `FLY_API_TOKEN`
- [ ] `APP_SECRET_DATABASE_URL`
- [ ] `APP_SECRET_OTEL_EXPORTER_OTLP_HEADERS`
- [ ] `APP_VAR_OTEL_EXPORTER_OTLP_ENDPOINT`

**Repo-level (previews):**
- [ ] `FLY_API_TOKEN`
- [ ] `PREVIEW_DATABASE_URL`
- [ ] `FLY_ORG` (optional)

## Other third-party accounts

| Service | Purpose | Account | Notes |
|---|---|---|---|
| `<none>` | | | |

## Cost notes

Roughly what this costs to run, and what's on a free tier — so a surprise bill
has an explanation.

## Teardown

When decommissioned, record it here (date, who, and confirm resources are gone).
See [teardown.md](docs/teardown.md).

- Torn down on: `—`
- Confirmed destroyed: Fly apps ☐ · Postgres ☐ · Grafana stack ☐ · repo archived ☐
