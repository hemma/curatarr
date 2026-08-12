# 0010 — Security & dependency automation

- **Status:** Accepted
- **Date:** 2026-07-06
- **Deciders:** template authors

## Context and problem statement

Security must be continuous and automated, not a periodic manual audit —
especially with fast agentic development and frequent dependency churn.

## Decision drivers

- Catch vulnerable dependencies, code flaws, secrets, and image/IaC misconfig
  automatically.
- Keep dependencies current with low human effort.
- Cover every ecosystem in the monorepo (npm, Go, Docker, Actions).

## Considered options

- **Dependency updates:** Renovate (grouping, monorepo-aware, multi-ecosystem)
  vs Dependabot (simpler, less flexible). → **Renovate**.
- **SAST/vuln:** CodeQL + govulncheck + npm audit vs a single paid SaaS.
  → **the free, native trio**.
- **Secrets:** gitleaks (pre-commit + CI) vs CI-only. → **both**.
- **Images/IaC:** Trivy vs none. → **Trivy**.

## Decision

Wire four layers:

1. **Renovate** — grouped, scheduled dependency PRs across npm, Go, Docker,
   Actions; security updates not held back.
2. **CodeQL + govulncheck + npm audit** — SAST + language vuln scanning in CI.
3. **gitleaks** — secret scanning in lefthook pre-commit and in CI.
4. **Trivy** — CVE + misconfig scan of built images and IaC before deploy.

Security findings are `fix`-priority and exempt from the "spec first" rule.

## Consequences

- **Good:** continuous, automated coverage of the main security surfaces at zero
  license cost; dependencies stay current with minimal effort.
- **Bad / trade-off:** some false positives and PR noise (tuned via config);
  scans add CI time (scheduled + path-filtered to manage).
- **Follow-ups:** [security.md](../security.md),
  [../../renovate.json](../../renovate.json),
  [../../.github/workflows/security.yml](../../.github/workflows/security.yml).

## Links

- Docs: [../security.md](../security.md)
