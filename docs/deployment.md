# Deployment

**Everything as code, no click-ops.** Production is defined by files in this
repo — `fly.toml` per deployable, SQL migrations, and GitHub Actions workflows.
There is no step that requires clicking around a web console.

Target: **[Fly.io](https://fly.io)**. It runs plain Docker containers close to
the "postgres is enough" ethos, has a small free-ish tier, managed Postgres,
scales toward zero when idle, and is fully driveable from CI. See ADR
[0004](adr/0004-deploy-on-flyio.md).

## What deploys

| Deployable | Source | Config |
|---|---|---|
| Web | `apps/web` | `infra/fly/web.fly.toml` |
| API | `services/api` | `infra/fly/api.fly.toml` |
| Database | Fly Postgres (or managed) | provisioned once, then migrations |

## Pipeline

```
push to main ─▶ CI (lint, test, build) ─▶ deploy.yml
                                              ├─ build & push images (per app)
                                              ├─ run DB migrations (goose)
                                              └─ flyctl deploy --remote-only
```

Deploys happen from `.github/workflows/deploy.yml` on green `main`. The only
secret required is `FLY_API_TOKEN` (a repo/environment secret). Migrations run
**before** the new image is released, and are written to be backward-compatible
so a rollback never strands the schema (expand/contract pattern).

## Preview deployments (per-PR)

Every pull request gets its own ephemeral environment via
[`.github/workflows/preview.yml`](../.github/workflows/preview.yml), using the
[`superfly/fly-pr-review-apps`](https://github.com/superfly/fly-pr-review-apps)
action:

```
PR opened/updated ─▶ deploy  <app>-api-pr-<n> and <app>-web-pr-<n>
                     └─ action comments the preview URLs on the PR
PR closed          ─▶ destroy both preview apps automatically
```

- Preview apps read `DATABASE_URL` from a **shared preview/staging Postgres**
  (secret `PREVIEW_DATABASE_URL`) — cheaper than a database per PR. If you need
  isolation, point the action's `postgres` input at a cluster to attach a
  fresh one per PR instead.
- Forked PRs are skipped (they can't access secrets), so preview deploys are for
  branches in this repo.
- Names use the `<app-slug>` set by `scripts/bootstrap.sh`.

## Local vs production parity

`docker-compose.yml` (dev) stands up Postgres with the same extensions
(`pg_cron`, `pg_trgm`) enabled in production. The app containers build from the
same `Dockerfile` used for the Fly image, so "works locally" tracks "works in
prod".

## Migrations

SQL migrations live in `infra/migrations/` and run with
[goose](https://github.com/pressly/goose):

```bash
goose -dir infra/migrations postgres "$DATABASE_URL" up
```

Rules:
- **Expand/contract.** Add columns/tables in one release, backfill, then remove
  the old shape in a later release. Never a destructive change in the same
  deploy that stops using the old shape.
- Migrations are forward-only in production; a bad migration is fixed by a new
  migration, not by editing history.
- Every migration is idempotent where feasible (`IF NOT EXISTS`).

## Environment variables & secrets

All config is environment variables (12-factor). **GitHub is the single source
of truth for production config** — nothing sensitive lives in the repo, and you
never run `flyctl secrets set` by hand. The deploy workflow syncs GitHub-held
values to Fly on every deploy.

### The naming convention (this is the whole trick)

You store production config in the GitHub **`production` environment**
(Settings → Environments → production), using a prefix that says how it's
handled:

| You add in GitHub | As a… | Synced to the app as | For |
|---|---|---|---|
| `APP_SECRET_<NAME>` | **Secret** (encrypted, masked) | Fly secret `<NAME>` | anything sensitive: `APP_SECRET_DATABASE_URL`, `APP_SECRET_OTEL_EXPORTER_OTLP_HEADERS` |
| `APP_VAR_<NAME>` | **Variable** (plain) | Fly secret `<NAME>` | non-secret per-env config: `APP_VAR_OTEL_RESOURCE_ATTRIBUTES` |

On deploy, [`_deploy.yml`](../.github/workflows/_deploy.yml) passes the whole
`secrets`/`vars` context to
[`scripts/sync-fly-secrets.mjs`](../scripts/sync-fly-secrets.mjs), which picks
out the prefixed keys, **strips the prefix**, and pipes them to
`flyctl secrets import --stage` (values via stdin, never on the command line).
The deploy that follows releases them. Add a key in GitHub → it's live on the
next deploy. Remove it in GitHub → run `flyctl secrets unset <NAME>` (removal is
intentionally manual so a typo can't wipe prod).

Keys **without** the prefix (`FLY_API_TOKEN`, `FLY_ORG`, `GITHUB_TOKEN`) are
control-plane only and never reach the app.

### Where each thing lives

| Scope | Where | Notes |
|---|---|---|
| **Local dev** | `.env` (git-ignored) | Copy from `.env.example`. |
| **Local services** | `docker-compose.yml` | Non-secret service config inline. |
| **Prod app config** | GitHub env `APP_SECRET_*` / `APP_VAR_*` | Synced to Fly on deploy. |
| **Static, non-secret prod** | `fly.toml` `[env]` | e.g. `OTEL_SERVICE_NAME` — same for every deploy, fine to commit. |
| **Pipeline-only** | GitHub secrets (no prefix) | `FLY_API_TOKEN`, `FLY_ORG`, `PREVIEW_DATABASE_URL`. |
| **Browser (web)** | `NEXT_PUBLIC_*` | Only this prefix reaches the client. |

### The keys this template expects

| Key | Kind | Used by |
|---|---|---|
| `FLY_API_TOKEN` | GitHub secret (no prefix) | deploy + preview workflows |
| `FLY_ORG` (optional) | GitHub secret (no prefix) | preview workflow |
| `APP_SECRET_DATABASE_URL` | GitHub secret | migrations + synced to api |
| `APP_SECRET_OTEL_EXPORTER_OTLP_HEADERS` | GitHub secret | synced to api/web (Grafana token) |
| `APP_VAR_OTEL_EXPORTER_OTLP_ENDPOINT` | GitHub variable | synced to api/web |
| `PREVIEW_DATABASE_URL` | GitHub secret (no prefix) | PR preview apps |

`.env.example` still documents the *shape* of every variable (with no real
values) so "what does this app read?" has one answer.

## Rollback

`flyctl releases` + `flyctl deploy --image <previous>` (or the Fly dashboard as a
break-glass). Because migrations are expand/contract, the previous image always
runs against the current schema.

## Bootstrapping a new project

1. `flyctl launch --no-deploy` per app (writes/updates the `fly.toml`).
2. `flyctl postgres create` and attach.
3. Add `FLY_API_TOKEN` as a GitHub Actions secret.
4. Push to `main` — CI does the rest.
