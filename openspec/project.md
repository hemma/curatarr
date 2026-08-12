# Project context

> Durable, high-signal context an agent should load before working on this
> project. Keep it short and current. This complements — does not repeat —
> [CLAUDE.md](../CLAUDE.md) and [docs/](../docs/).

## What this project is

<!-- One paragraph: what are we building and for whom? Replace this. -->
This is a fresh project from the agentic-base-template. Describe the product
here.

## Domain glossary

<!-- The 5–15 nouns that matter. Keep definitions one line each. -->
- **Widget** — _(example)_ the core entity; replace with your domain.

## Current capabilities

The authoritative list lives in [`specs/`](specs/). Each subdirectory is one
capability with its requirements and acceptance criteria.

## Conventions specific to this project

<!-- Anything an agent must know that isn't already in docs/guidelines. -->
- Language split: Go services (`services/`), TS web (`apps/`). See ADR 0002.
- One datastore: Postgres. See ADR 0003 before adding any dependency.

## Environments

- **local** — `docker-compose up` (Postgres + apps).
- **production** — Fly.io, deployed from `main`. See docs/deployment.md.

## Key contacts / ownership

<!-- Optional: who owns what. -->
