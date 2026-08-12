# TypeScript & Next.js conventions

Web apps are **Next.js (App Router)** in `apps/`. Shared code lives in
`packages/`.

## App layout

```
apps/web/
├── app/                 # App Router: routes, layouts, server components
│   ├── (marketing)/     # route groups
│   ├── api/             # route handlers (thin; heavy logic → Go service)
│   └── layout.tsx
├── components/          # React components (client + server)
├── lib/                 # client helpers, data access, telemetry
├── instrumentation.ts   # OTel init (Next hook)
├── e2e/                 # Playwright specs
└── vitest.config.ts
```

## Conventions

- **Server Components by default.** Add `'use client'` only when you need
  interactivity/state. Fetch data in Server Components.
- **TypeScript strict.** `any` is a lint error; model data with explicit types.
  Prefer `type` for data shapes.
- **Validate at the boundary** with [zod](https://zod.dev) — form input, route
  handler params, external API responses.
- **Data flow:** the web app calls Go services over HTTP for writes and complex
  reads. Direct Postgres access from Next is allowed only for simple,
  read-mostly view logic, and stays in `lib/`.
- **No secret leakage.** Only `NEXT_PUBLIC_*` env vars reach the client;
  everything else is server-only.
- **Styling:** pick one system per project (Tailwind is the default) and keep it
  consistent; no ad-hoc inline style sprawl.

## Shared packages

- `packages/tsconfig` — base `tsconfig` extended by each app.
- Add shared packages only when code is *proven* shared (used by ≥2 apps).
  Premature sharing couples things that should evolve independently.

## Errors & logging

- Structured logging with `pino`; logs carry the OTel `trace_id`.
- Surface user-facing errors through error boundaries / `error.tsx`; never leak
  stack traces to the client.

## Testing

Vitest + Testing Library for unit/component; Playwright for e2e against the
composed stack. Coverage gated at 80%. See [testing.md](../testing.md).
