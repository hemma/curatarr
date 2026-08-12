# 0004 — Deploy on Fly.io, as code

- **Status:** Accepted
- **Date:** 2026-07-06
- **Deciders:** template authors

## Context and problem statement

We need a deploy target that is cheap/free for small projects, runs plain
containers (Go binary + Next.js), offers managed Postgres, and can be driven
entirely from CI with **no click-ops**.

## Decision drivers

- Cheap or free at small scale; scale toward zero when idle.
- Runs standard Docker containers (no serverless runtime constraints).
- Managed Postgres available; global-ish latency.
- Fully declarative + CLI-driven (IaC, CI deploys).

## Considered options

- **Fly.io** — Docker anywhere, `fly.toml` declarative config, managed Postgres,
  `flyctl` from CI, small free-ish tier.
- **Coolify on a cheap VPS** — self-hosted PaaS, very cheap, but you operate the
  box.
- **Render/Railway** — simple blueprints, but weaker free tier / more lock-in.
- **Kubernetes** — scales, but far too heavy for a small-project template.
- **Cloudflare/serverless** — cheap idle, but constrains us away from
  long-running containers and vanilla Postgres.

## Decision

Deploy to **Fly.io**, configured by `fly.toml` files in `infra/fly/`, deployed
from `.github/workflows/deploy.yml` on green `main`. Migrations run from CI
before release. The only required secret is `FLY_API_TOKEN`.

## Consequences

- **Good:** cheap, container-native, no console clicking, easy rollback via
  image releases, managed Postgres with the extensions we need.
- **Bad / trade-off:** some Fly-specific config; provider risk (mitigated —
  they're plain containers, portable to any Docker host / Coolify).
- **Follow-ups:** [deployment.md](../deployment.md).

## Links

- Docs: [../deployment.md](../deployment.md)
