# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

- `agroyield` (`/`) — AgroYield: a mobile-first yield monitoring web app for Indian farmers. React + Vite, earthy green/orange palette (#2d6a4f / #52b788 / #f4a261), bottom-tab nav, multilingual (EN/HI/TA/TE) via local JSON i18n. Pages: Home, Predict, Dashboard, History, Advisor (AI chatbot), Weather, Alerts, Market, Calculator, Calendar, Profile. Persists profile, plots, prediction history, last calc and last weather coords in `localStorage` under the `agroyield:` prefix.
- `api-server` (`/api`) — Express 5 API. Routes:
  - `GET /healthz`
  - `POST /predict` — rule-based crop yield prediction with smart insights and chart series
  - `GET /weather?lat&lon&crop?` — proxies OpenWeatherMap current + 5-day forecast and synthesises crop-aware alerts (requires `OPENWEATHER_API_KEY`)
  - `/anthropic/conversations` (CRUD + `/messages` SSE) — AI Crop Advisor backed by Claude (model `claude-sonnet-4-6`) via Replit AI Integrations. Conversations and messages persisted in PostgreSQL.
- `mockup-sandbox` (`/__mockup`) — design sandbox.

## Integrations & Secrets

- Replit AI Integrations: Anthropic (`AI_INTEGRATIONS_ANTHROPIC_BASE_URL`, `AI_INTEGRATIONS_ANTHROPIC_API_KEY`) — auto-provisioned. Used via `@workspace/integrations-anthropic-ai`.
- `OPENWEATHER_API_KEY` — required for `/api/weather`. Newly issued OpenWeatherMap free-tier keys can take up to ~2 hours to activate; the weather page surfaces friendly errors meanwhile.
- `DATABASE_URL` (+ `PG*`) — Replit-managed Postgres.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/agroyield run typecheck` — typecheck the AgroYield frontend

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
