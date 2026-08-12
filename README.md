# Agentic Base Template

An opinionated monorepo template for building **web apps** and **container
services** with an **agentic, spec-driven workflow** — designed so that as much
as possible (code style, tests, specs, security, deployment) is **enforced
automatically** and runs **cheap or free** for small projects.

> Philosophy: **[Postgres is enough](https://postgresisenough.dev/).** One
> database does jobs, cache, search, pub/sub and cron before you reach for
> Redis, Kafka, Elasticsearch, or a scheduler. Fewer moving parts, lower cost,
> less to operate.

## The stack at a glance

| Concern | Choice |
|---|---|
| Services | **Go** (single static binary per service) |
| Web apps | **TypeScript** + **Next.js** (App Router) |
| Package manager | **npm** workspaces (TS) · **go.work** (Go) |
| Database | **PostgreSQL** — and _only_ Postgres (see below) |
| Deployment | **Fly.io** via `fly.toml`, deployed from CI (no click-ops) |
| Observability | **OpenTelemetry** → **Grafana Cloud** (free tier) |
| Analytics | events → Postgres → **Grafana** dashboards |
| Specs | **OpenSpec** convention, Claude-Code-native (`openspec/`) |
| Lint/format | **Biome** (TS) · **golangci-lint** + gofmt (Go) |
| Commits | **Conventional Commits** + auto changelog |
| Hooks | **lefthook** (pre-commit / pre-push) |
| Tests | full pyramid — unit · integration (testcontainers) · e2e (Playwright) — with coverage gates |
| Security | **Renovate** · **CodeQL** · **govulncheck** · npm audit · **gitleaks** · **Trivy** |
| CI/CD | **GitHub Actions** |

## Repository layout

```
.
├── apps/            # TypeScript apps (Next.js web, admin, ...)
│   └── web/
├── services/        # Go services (single binary each)
│   └── api/
├── packages/        # Shared TS packages (config, tsconfig, ui, ...)
├── infra/           # Deployment as code — fly.toml, migrations
├── openspec/        # Spec-driven workflow: current truth + change proposals
├── docs/            # Architecture, guidelines, ADRs (Markdown)
├── scripts/         # Repo automation (spec validation, AC traceability)
├── .claude/         # Claude Code slash commands + settings
└── .github/         # CI/CD workflows, templates
```

## Getting started

This is a **template**. To spin up a new project:

1. Create your repo from this template (GitHub "Use this template").
2. Open it in the **dev container** (VS Code "Reopen in Container", or GitHub
   Codespaces). This provisions Go, Node, Docker, and all tools automatically —
   see [`.devcontainer/`](.devcontainer/). _(Or set up locally: steps 3–5.)_
3. Run the one-time rename: `./scripts/bootstrap.sh <module-path> <app-slug>`
   (updates the Go module path and Fly app names — see the script).
4. `npm install` and `go work sync` (the dev container does this for you).
5. `lefthook install` to activate git hooks, then read
   **[docs/agentic-workflow.md](docs/agentic-workflow.md)** — this is how you and
   Claude build features here.

### Dev container

The repo ships a [dev container](.devcontainer/devcontainer.json): Go 1.24,
Node 22, Docker-in-Docker (for testcontainers), the GitHub CLI, and the full
toolchain (golangci-lint, goose, govulncheck, Biome, lefthook, Playwright)
installed by [`post-create.sh`](.devcontainer/post-create.sh). Ports 3000
(web), 8080 (api), and 5432 (postgres) are forwarded. It's the fastest way to a
reproducible environment — locally or in Codespaces.

## How you build things here

Every non-trivial change starts as a **spec**, not code:

1. **Grill** — `/spec` opens an interrogation to turn a fuzzy idea into a
   crisp change proposal with **testable acceptance criteria (ACs)**.
2. **Plan** — `/plan` turns the proposal into a task list.
3. **Implement** — `/implement` writes code + tests, one task at a time.
4. **Verify** — `/verify` runs the pyramid and checks every AC is exercised.
5. **Archive** — on merge, the spec delta folds into `openspec/specs`
   (current truth). CI blocks merge until all ACs are checked off.

See **[docs/agentic-workflow.md](docs/agentic-workflow.md)** and
**[openspec/README.md](openspec/README.md)**.

## Documentation

- [Bootstrap checklist](docs/bootstrap-checklist.md) — the manual setup steps
  (accounts, tokens, secrets) for a new project
- [`PROJECT.md`](PROJECT.md) — the per-project record: which accounts/resources
  back this project (fill in during bootstrap)
- [Teardown](docs/teardown.md) — how to bring a project fully down
- [Architecture](docs/architecture.md) — the whole system, and why
- [Postgres is enough](docs/postgres-is-enough.md) — how one DB covers it all
- [Agentic workflow](docs/agentic-workflow.md) — spec-driven development
- [Deployment](docs/deployment.md) — Fly.io, as code
- [Observability](docs/observability.md) — OTel + Grafana
- [Analytics](docs/analytics.md) — events in Postgres
- [Testing](docs/testing.md) — the pyramid and the gates
- [Security](docs/security.md) — scanning + dependency automation
- [Guidelines](docs/guidelines/) — code style, Go, TypeScript, git
- [ADRs](docs/adr/) — the decisions behind all of the above

## License

MIT — see [LICENSE](LICENSE).
