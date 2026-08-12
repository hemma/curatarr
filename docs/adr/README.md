# Architecture Decision Records

We record every significant, hard-to-reverse decision as an ADR using the
[MADR](https://adr.github.io/madr/) format. ADRs are immutable once
`Accepted` — to change a decision, write a new ADR that supersedes the old one.

New ADR: copy [`template.md`](template.md), take the next number, fill it in,
open it in the PR that makes the change.

## Index

| # | Decision | Status |
|---|---|---|
| [0001](0001-record-architecture-decisions.md) | Record architecture decisions (use ADRs) | Accepted |
| [0002](0002-language-split-go-services-ts-web.md) | Go for services, TypeScript for web | Accepted |
| [0003](0003-postgres-is-enough.md) | Postgres is enough (one datastore) | Accepted |
| [0004](0004-deploy-on-flyio.md) | Deploy on Fly.io as code | Accepted |
| [0005](0005-observability-otel-grafana.md) | OpenTelemetry → Grafana Cloud | Accepted |
| [0006](0006-monorepo-layout.md) | Monorepo layout | Accepted |
| [0007](0007-spec-driven-openspec-convention.md) | Spec-driven dev with OpenSpec convention | Accepted |
| [0008](0008-tooling-biome-golangci-lefthook.md) | Biome, golangci-lint, lefthook, Conventional Commits | Accepted |
| [0009](0009-testing-strategy.md) | Full test pyramid with coverage gates | Accepted |
| [0010](0010-security-and-dependency-automation.md) | Security & dependency automation | Accepted |

When you must reach past a decision (e.g. add Redis despite ADR-0003), the new
ADR references and supersedes the constraint it relaxes.
