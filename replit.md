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

- `agroyield` (`/`) — AgroYield: Smart Crop Yield Prediction. React + Vite frontend with framer-motion animations, glassmorphism UI, and a green/yellow agriculture palette. Calls the shared API server's `POST /api/predict` for rule-based yield predictions.
- `api-server` (`/api`) — Express 5 API. Adds `POST /predict` (rule-based: base = area × 100, +20% if rainfall > 200, +15% if Loamy soil, +10% if 20°C ≤ temp ≤ 30°C).
- `mockup-sandbox` (`/__mockup`) — design sandbox.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
