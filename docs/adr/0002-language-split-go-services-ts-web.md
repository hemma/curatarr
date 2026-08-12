# 0002 — Go for services, TypeScript for web

- **Status:** Accepted
- **Date:** 2026-07-06
- **Deciders:** template authors

## Context and problem statement

The template needs a language strategy for two workloads: container-based
backend services and web applications. One-language-everywhere is tempting for
simplicity, but the two workloads have different sweet spots.

## Decision drivers

- Low operational surface and cheap hosting (small static binaries).
- Fast, safe backend concurrency and great observability tooling.
- Best-in-class web/UI ecosystem and SSR.
- Keep the number of runtimes small.

## Considered options

- **TypeScript everywhere** — one language, but Node services are heavier to
  deploy/operate and weaker for CPU-bound/concurrent backend work.
- **Go services + TypeScript web** — each layer uses its strongest tool; two
  languages, clean boundary (HTTP).
- **Python/Rust services + TS web** — Python is great for data but slower/heavier
  to deploy; Rust is powerful but slows iteration for a solo/small team.

## Decision

**Go for `services/`, TypeScript (Next.js) for `apps/`.** The boundary is HTTP +
OpenTelemetry. No third runtime without a new ADR.

## Consequences

- **Good:** tiny static service binaries (cheap Fly deploys), excellent Go
  concurrency + tooling, top-tier web ecosystem. Clear separation of concerns.
- **Bad / trade-off:** two toolchains; no shared types across the HTTP boundary
  (mitigated by generated OpenAPI clients when needed).
- **Follow-ups:** see [guidelines/go.md](../guidelines/go.md) and
  [guidelines/typescript.md](../guidelines/typescript.md).

## Links

- Related: [0006](0006-monorepo-layout.md)
