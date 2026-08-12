# Teardown — bringing a project fully down

How to decommission a project so nothing keeps running (or billing). Some of
this is scripted; the account-level bits are manual by design (so a script can't
nuke the wrong thing). Work top to bottom, then record it in
[`PROJECT.md`](../PROJECT.md).

> ⚠️ **Destructive and irreversible.** Postgres data is gone for good unless you
> snapshot first. Double-check you're pointed at the right project/org.

## 0. Snapshot first (optional but wise) 🧑

```bash
flyctl postgres connect --app <app-slug>-db   # or pg_dump via the proxy
pg_dump "$DATABASE_URL" > backup-$(date +%F).sql
```

## 1. Destroy Fly apps + Postgres 🤖

The script destroys the api, web, and Postgres apps, and sweeps up any leftover
PR-preview apps for this slug:

```bash
./scripts/teardown.sh <app-slug>          # prompts for confirmation
./scripts/teardown.sh <app-slug> --yes    # non-interactive
```

What it runs under the hood (safe to do by hand instead):

```bash
flyctl apps destroy <app-slug>-api --yes
flyctl apps destroy <app-slug>-web --yes
flyctl apps destroy <app-slug>-db  --yes   # ⚠️ deletes the database
# plus any <app-slug>-{api,web}-pr-<n> preview apps
```

Verify nothing remains:

```bash
flyctl apps list        # should show none of this project's apps
```

## 2. Revoke the Fly deploy token 🧑

```bash
flyctl tokens list
flyctl tokens revoke <id>   # the deploy token you minted for CI
```

## 3. Delete the Grafana Cloud stack 🧑

grafana.com → your org → **Stacks** → delete the project's stack. (Free tier, so
leaving it costs nothing, but delete it to keep things tidy and stop ingest.)

## 4. GitHub 🧑

- Delete the environment secrets/variables (Settings → Environments →
  `production`) and repo-level preview secrets — so tokens can't be reused.
- Disable workflows (or they'll keep trying to deploy): Settings → Actions, or
  just archive/delete the repo.
- **Archive** the repo (keeps history, read-only) or **delete** it.
- Uninstall the Renovate app from the repo.

## 5. DNS / domains 🧑

Remove any DNS records pointing at the Fly apps, and release the domain if you
don't need it.

## 6. Record it 🧑

Update the **Teardown** section of [`PROJECT.md`](../PROJECT.md): date, and tick
off Fly apps · Postgres · Grafana · repo. Set the project **Status** to
`torn down`.

---

### Partial teardown

- **Pause (stop billing, keep data):** Fly apps already scale to zero
  (`min_machines_running = 0`), so idle apps cost little. To be sure, scale to
  zero machines: `flyctl scale count 0 --app <app-slug>-api`. Postgres keeps
  running — `flyctl machine stop` its machine to pause it.
- **Tear down a single PR preview:** closing the PR triggers
  `preview.yml` to destroy it automatically.
