# Security & dependency automation

Security is automated and continuous, not a checklist someone remembers. The
template wires four layers into CI and pre-commit. See ADR
[0010](adr/0010-security-and-dependency-automation.md).

## Dependency updates — Renovate

[Renovate](https://docs.renovatebot.com) opens grouped, scheduled dependency
PRs across **every** ecosystem in the repo: npm, Go modules, Dockerfiles, and
GitHub Actions. Config in [`renovate.json`](../renovate.json):

- Minor/patch updates grouped and, once CI is trusted, auto-merged.
- Major updates get their own PR with release notes for review.
- A weekly schedule keeps noise down; security updates are not held back.

Renovate PRs are the one code change exempt from the spec requirement.

## Static & vulnerability analysis — CI

The [`security.yml`](../.github/workflows/security.yml) workflow runs on PRs and
a schedule:

| Tool | Scans | Blocks on |
|---|---|---|
| **CodeQL** | Go + JS/TS source for injection, authz, etc. | high-severity alerts |
| **govulncheck** | Go binaries against the Go vuln DB (only reachable calls) | known-exploitable vulns |
| **npm audit** | npm dependency tree | high/critical advisories |
| **Trivy** | built Docker images + IaC (`fly.toml`, Dockerfiles) | CVEs + misconfig |

## Secret scanning — gitleaks

[gitleaks](https://github.com/gitleaks/gitleaks) runs both as a **lefthook
pre-commit hook** (catches secrets before they're committed) and in **CI**
(catches anything that slipped through, and scans PR diffs). A committed secret
fails the build.

## Baseline app-security practices

Enforced by convention + review (and, where possible, lint rules):

- **Parameterized SQL only** — pgx/prepared statements; string-built SQL is a
  lint failure.
- **Input validation at the edge** — zod (TS) / explicit validation (Go) on all
  external input.
- **Secrets via environment**, never in code or logs; `.env` is git-ignored and
  `.env.example` documents shape only.
- **Least-privilege DB roles** — the app connects as a role that can't DDL in
  production.
- **Security headers & CSRF** handled by the web framework defaults, verified in
  e2e.
- **Dependencies pinned** via lockfiles; CI runs `npm ci` and `go mod verify`.

## Responding to findings

Security alerts (Renovate security PRs, CodeQL, govulncheck) are treated as
`fix`-priority and are exempt from the "spec first" rule — but the fix still
ships with a test where a regression is possible.
