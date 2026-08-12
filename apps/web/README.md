# apps/web

The example Next.js (App Router) web app. Server Components by default; talks to
Go services over HTTP. Replace the placeholder home page with your own. See
[docs/guidelines/typescript.md](../../docs/guidelines/typescript.md).

## Layout

```
app/                 App Router: routes, layouts, server components
  api/health/route.ts  liveness endpoint (used by Fly health checks)
  layout.tsx, page.tsx
lib/                 client/server helpers, testable domain logic
instrumentation.ts   OpenTelemetry init hook (stub — wire per docs/observability.md)
e2e/                 Playwright specs
```

## Run

```bash
npm run dev --workspace web     # http://localhost:3000
```

(Run from the repo root; the app is an npm workspace named `web`.)

## Test

```bash
npm run test --workspace web           # Vitest unit/component
npm run test:coverage --workspace web  # with the 80% coverage gate
npm run e2e --workspace web            # Playwright (builds + serves first)
npm run typecheck --workspace web      # tsc --noEmit
```

Lint/format for the whole repo is Biome, run from the root: `npm run lint`.
See [docs/testing.md](../../docs/testing.md).

## Configuration

Env vars are read at build/runtime. Only `NEXT_PUBLIC_*` reach the browser;
everything else is server-only. See [`.env.example`](../../.env.example).

| Var | Purpose | Default |
|---|---|---|
| `PORT` | Listen port | `3000` |
| `NEXT_PUBLIC_APP_NAME` | Client-visible app name | — |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Telemetry target | — |

## Build & deploy

`output: 'standalone'` (see `next.config.mjs`) produces a minimal server bundle.
The [`Dockerfile`](Dockerfile) builds it; Fly deploys it via
[`infra/fly/web.fly.toml`](../../infra/fly/web.fly.toml) from CI. See
[docs/deployment.md](../../docs/deployment.md).

## Adding a feature

Drive it through the spec workflow (`/spec` → `/plan` → `/implement` →
`/verify`). See [docs/agentic-workflow.md](../../docs/agentic-workflow.md).
