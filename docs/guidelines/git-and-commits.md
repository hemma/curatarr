# Git, commits & pull requests

## Branches

- `main` is always deployable; deploys happen from green `main`.
- Work on short-lived branches named `<type>/<change-id>-<slug>`, e.g.
  `feat/widgets-search-a1b2`.
- Rebase on `main` before opening a PR; keep history linear.

## Conventional Commits

Every commit follows [Conventional Commits](https://www.conventionalcommits.org)
— enforced by commitlint (pre-commit) and CI:

```
<type>(<scope>): <summary>

[body]

[footer]
```

Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `build`, `ci`,
`perf`, `revert`. Scope is the app/service/package (`api`, `web`, `deps`).
Breaking changes: `feat(api)!: ...` or a `BREAKING CHANGE:` footer.

Reference the OpenSpec change id in the body: `Change: widgets-search`.

The commit history drives the **auto-generated changelog and releases**
(release-please). Write summaries for humans reading the changelog.

## Pull requests

- One change proposal per PR (see [agentic-workflow.md](../agentic-workflow.md)).
- PRs touching `apps/**` or `services/**` **must** reference an active
  `openspec/changes/<id>/` directory — CI enforces it. `chore`/`docs` PRs are
  exempt via label.
- All acceptance-criteria checkboxes in the change must be checked before merge.
- CI must be green: lint, unit, integration, e2e, coverage, security, spec
  checks.
- Squash-merge; the squash summary is a Conventional Commit.

## What CI blocks on

| Gate | Source |
|---|---|
| Commit format | commitlint |
| Lint/format | Biome, golangci-lint |
| Tests + coverage | Vitest, go test, Playwright |
| Spec structure & ACs | `scripts/validate-specs.mjs`, AC traceability |
| Security | CodeQL, govulncheck, npm audit, gitleaks, Trivy |

See the [workflows](../../.github/workflows/).
