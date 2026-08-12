# CLAUDE.md — how Claude works in this repo

This file is the contract for agentic development here. Read it fully before
making changes. `AGENTS.md` is a symlink to this file for tools that expect
that name.

## Start here (returning to this project?)

Before doing anything operational, read **`PROJECT.md`** in the repo root — it's
the record of what backs this specific project: which Fly account/org, the app
and database names, the Grafana Cloud stack, domains, and which config keys are
set in GitHub. It's the fastest way to reorient after time away, and the thing
to keep current when infrastructure changes.

- **Standing up a new project?** → `docs/bootstrap-checklist.md` (manual account
  and secret setup), then fill in `PROJECT.md`.
- **Shutting one down?** → `docs/teardown.md` (and `scripts/teardown.sh`).
- **Config/secrets** live in GitHub, synced to Fly on deploy — never hard-code
  them or add them to the repo. See `docs/deployment.md`.

## Prime directive: spec before code

**No non-trivial change begins as code.** It begins as a **change proposal** in
`openspec/changes/<change-id>/` with **testable acceptance criteria**. This is
the OpenSpec convention (see `openspec/README.md`). The flow:

```
/spec  →  grill the user into a proposal + ACs
/plan  →  break the proposal into tasks.md
/implement  →  build one task at a time, tests first where sensible
/verify  →  run the pyramid, prove every AC is exercised
/archive →  fold the spec delta into openspec/specs (current truth)
```

"Trivial" (no proposal required): typo/comment fixes, dependency bumps from
Renovate, formatting, and doc-only edits. Everything touching `apps/**` or
`services/**` behavior needs a proposal — CI enforces this on PRs.

### The "grill me" intake

When a request is fuzzy, **do not start scaffolding.** Interrogate first — one
focused batch of questions at a time (prefer `AskUserQuestion`) covering: the
user problem, scope boundaries, non-goals, data model, failure modes, and what
"done" means. Only once the acceptance criteria are crisp do you write the
proposal. A good AC is observable and testable, e.g.:

> **AC-widgets-3** — Given an unauthenticated request to `POST /widgets`, the
> API responds `401` and writes no row. _(test: `widgets_auth_test.go`)_

Every AC gets a stable, **capability-namespaced** ID — `AC-<capability>-<n>`,
e.g. `AC-widgets-3`, `AC-hitl-1`, `AC-console-5` — and names the test(s) that
cover it. The `<capability>` prefix (the spec's capability directory, kebab-case)
makes each ID **locally readable** and **globally unique**, so a test can never
vacuously satisfy an unrelated change's AC just because both numbered it `1`.
`scripts/check-ac-traceability.mjs` verifies each AC ID appears in a test.

## Repository map

| Path | What | Language |
|---|---|---|
| `apps/web` | Next.js web app | TypeScript |
| `services/api` | Example HTTP service | Go |
| `packages/*` | Shared TS (tsconfig, config, ui) | TypeScript |
| `infra/fly` | `fly.toml` per deployable | TOML |
| `infra/migrations` | SQL migrations (goose) | SQL |
| `openspec/` | Specs: current truth + proposals | Markdown |
| `docs/` | Architecture, guidelines, ADRs | Markdown |

## Non-negotiables

- **Postgres is enough.** Do not add Redis, Kafka, Elasticsearch, a separate
  scheduler, or another datastore without an ADR justifying it. Reach for
  Postgres features first (see `docs/postgres-is-enough.md`).
- **Deployment is code.** No console/click-ops. Anything that changes what runs
  in production is a file (`fly.toml`, a workflow, a migration).
- **Tests are part of the change,** never a follow-up. New behavior ships with
  unit + integration coverage; user-facing flows get an e2e test.
- **Conventional Commits.** `type(scope): summary`. CI + commitlint enforce it.
- **One language per layer.** Go for services, TypeScript for web. Don't
  introduce a third runtime without an ADR.

## Commands you'll use

```bash
npm run lint          # Biome (TS) — check + format
npm run test          # Vitest (TS unit)
npm run e2e           # Playwright
go test ./...                    # Go unit tests (no Docker needed)
go test -tags=integration ./...  # + testcontainers Postgres (needs Docker — see below)
golangci-lint run     # Go lint
lefthook run pre-commit
node scripts/validate-specs.mjs           # spec structure gate
node scripts/check-ac-traceability.mjs    # AC ↔ test gate
```

### Integration tests need Docker — check, and start it if needed

The `//go:build integration` tests spin real Postgres via testcontainers, so a
Docker daemon must be running. **Before running them (or claiming they're
unrunnable), check for Docker and start it if it's down** — don't just report
"no Docker" and skip:

```bash
docker info >/dev/null 2>&1 || sudo dockerd >/tmp/dockerd.log 2>&1 &   # start if down
until docker info >/dev/null 2>&1; do sleep 1; done                    # wait until ready
go test -tags=integration -p 1 ./...   # -p 1 serializes packages so containers don't contend
```

Run the integration packages serially (`-p 1`): running container-heavy packages
in parallel can flake on container startup under memory/CPU pressure. If `dockerd`
isn't installed at all (not just stopped), then integration tests genuinely can't
run locally — say so, and note they run in CI.

### Turning CI off (out of Actions minutes) — then gate locally

The PR-check workflows (`ci`, `security`, `spec-check`, `preview`) are governed by
a single **repository variable `RUN_CI`**:

- **Unset / any value other than `false`** → CI runs normally (the default).
- **`RUN_CI=false`** → every job in those workflows is skipped. Skipped jobs cost
  **zero** Actions minutes, so this is the switch to flip when the account is out
  of minutes. Set it with `gh variable set RUN_CI --body false` (or in
  **Settings → Secrets and variables → Actions → Variables**), and record the
  state in `PROJECT.md`.

**When `RUN_CI=false`, CI is not checking your work — you are.** Before you open a
PR, and again before you merge one, run the local mirror and make it pass:

```bash
npm run ci                 # spec gates + affected web/go, scoped to changed files
npm run ci -- --all        # everything, regardless of what changed
npm run ci -- --security   # also govulncheck + npm audit
npm run ci -- --base main  # diff base when there's no origin/main (default: origin/main)
```

`scripts/ci-local.sh` runs the same gates the workflows do, so green locally means
green in CI. It reports missing optional toolchains (Docker, `golangci-lint`,
`go-test-coverage`) as **skipped**, not passed — if a skip covers a gate that
matters for your change, install the tool and re-run rather than merging blind.
Keep the script in sync with `.github/workflows/*.yml` whenever either changes.

## When editing

- Match the surrounding code's style; the linters are the source of truth.
- Keep services as single binaries with a thin `cmd/` and logic in `internal/`.
- Every new endpoint/job is instrumented with OpenTelemetry (traces + metrics).
- Update the relevant doc/ADR in the same PR when a decision changes.

## An ADR is required when you

change a technology choice, cross a "non-negotiable" above, alter the public
API/contract of a service, or change the deployment topology. Use
`docs/adr/template.md`; number sequentially.
