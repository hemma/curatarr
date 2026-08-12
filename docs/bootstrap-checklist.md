# Bootstrap checklist (the manual steps)

Most of this template is code, but a few things **can't** be — creating
accounts, minting tokens, and clicking "create stack". This is the one-time
runbook for standing up a new project. Work top to bottom; when you're done,
fill in [`PROJECT.md`](../PROJECT.md) so future-you knows what backs this
project.

Legend: 🧑 = manual (browser/CLI, unavoidable) · 🤖 = code/automated.

## 0. Accounts you'll need

| Account | Why | Free tier | 🧑/🤖 |
|---|---|---|---|
| **GitHub** | repo, CI/CD, secrets store | yes | 🧑 |
| **Fly.io** | hosting (apps + Postgres) | small allowance | 🧑 |
| **Grafana Cloud** | logs/metrics/traces (OTel) | yes (generous) | 🧑 |

Record which login/org you used for each in `PROJECT.md` — this is the thing
that's painful to reconstruct later.

## 1. Create the repo 🧑

- GitHub → "Use this template" → new repo.
- Clone it (or open in the dev container / Codespaces).

## 2. Rename the template 🤖

```bash
./scripts/bootstrap.sh github.com/<you>/<project> <app-slug>
go work sync && npm install && lefthook install
```

This rewrites the Go module path and sets Fly app names to `<app-slug>-api` /
`<app-slug>-web` (prod + PR previews). Review `git diff`, commit.

## 3. Fly.io 🧑

Install `flyctl` (present in the dev container) and log in:

```bash
flyctl auth login          # opens browser
flyctl orgs list           # note the org you'll use → PROJECT.md
```

Create the apps (config already exists; `--no-deploy` just registers the name):

```bash
flyctl launch --no-deploy --copy-config --config infra/fly/api.fly.toml
flyctl launch --no-deploy --copy-config --config infra/fly/web.fly.toml
```

Create Postgres and attach it to the API (this sets `DATABASE_URL` on the app,
and prints the connection string once — copy it):

```bash
flyctl postgres create --name <app-slug>-db --region arn --org <org>
flyctl postgres attach <app-slug>-db --app <app-slug>-api
```

Mint a deploy token for CI:

```bash
flyctl tokens create deploy -x 999999h   # copy the token → GitHub secret below
```

> Record app names, the DB app name, region, and org in `PROJECT.md`.

## 4. Grafana Cloud 🧑

- Create a **free stack** at grafana.com.
- Grab the **OTLP endpoint** and generate a token → base64 `instanceID:token`
  for the `Authorization: Basic …` header.
- Note the stack name/URL in `PROJECT.md`.

## 5. GitHub environment + secrets 🧑

Settings → Environments → **New environment: `production`**. Add:

| Name | Kind | Value |
|---|---|---|
| `FLY_API_TOKEN` | secret | the deploy token from step 3 |
| `APP_SECRET_DATABASE_URL` | secret | the Postgres connection string |
| `APP_SECRET_OTEL_EXPORTER_OTLP_HEADERS` | secret | `Authorization=Basic <b64>` |
| `APP_VAR_OTEL_EXPORTER_OTLP_ENDPOINT` | variable | Grafana OTLP endpoint |

For PR previews (repo-level secrets, or the `production` env):

| Name | Kind | Value |
|---|---|---|
| `FLY_API_TOKEN` | secret | same deploy token (repo secret) |
| `PREVIEW_DATABASE_URL` | secret | a shared preview/staging DB URL |
| `FLY_ORG` | secret | your Fly org (optional) |

> Prefix rule: `APP_SECRET_*` / `APP_VAR_*` are auto-synced to Fly on deploy
> (see [deployment.md](deployment.md)). Everything else stays pipeline-only.
> Record the **key names you set** (not values) in `PROJECT.md`.

## 6. Repo settings 🧑

These one-time settings are what several workflows need to go green (a fresh
clone will otherwise show red **Release** / **CodeQL** runs):

- **Actions → General → Workflow permissions:**
  - Select **Read and write permissions** (archive-specs pushes commits).
- **Automated releases (opt-in, off by default so the workflow stays green):**
  to turn on release-please changelog/release PRs:
  1. Variables → add repo variable **`ENABLE_RELEASE` = `true`**.
  2. Actions → General → Workflow permissions → ✓ **Allow GitHub Actions to
     create and approve pull requests** (a **separate checkbox** from read/write
     — release-please errors without it). Until enabled, **Release** simply
     skips.
- **Code scanning (CodeQL):** runs only on **public** repos or private repos
  with **GitHub Advanced Security**; on a private repo without GHAS the CodeQL
  job **skips** (no red check) and starts running once scanning is available.
- **Deploy/Preview** stay skipped until `FLY_API_TOKEN` is set (step 5) — they
  gate themselves, so no red runs in the meantime.
- **Branch protection** on `main`: require CI, spec-check, and security checks;
  require PR review.
- **Renovate**: install the Renovate GitHub App on the repo (config already in
  `renovate.json`).

## 7. First deploy 🤖

Push to `main` (or run the **Deploy** workflow manually). CI runs, migrations
apply, secrets sync to Fly, and both apps deploy. Verify:

```bash
flyctl status --app <app-slug>-api
curl https://<app-slug>-api.fly.dev/healthz
```

## 8. Record it 🧑

Fill in [`PROJECT.md`](../PROJECT.md). Commit it. Done.

---

When you're ready to shut the project down, see
[teardown.md](teardown.md).
