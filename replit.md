# LML CRM — Document Generation Portal

A CRM for Leicester Metals Ltd: manage companies, customers, and products, and generate business documents (invoices, delivery notes, weighbridge tickets, waste transfer notes, remittance advice).

## Run & Operate

- Workflow `artifacts/portal: web` — runs the React portal (dev port from artifact config)
- Workflow `artifacts/api-server: API Server` — runs the Express API (port 8080, mounted at `/api`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string (already provisioned)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/portal` — React/Vite frontend (dashboard, companies, customers, products, documents)
- `artifacts/api-server` — Express API (routes under `src/routes`)
- `lib/db` — Drizzle schema (companies, customers, products, documents, categories, document types)
- `lib/api-spec/openapi.yaml` — source of truth for API contracts
- `lib/api-client-react` — generated React Query hooks used by the portal

## Architecture decisions

- Backend auto-seeds initial data on first run when the database is empty (see `artifacts/api-server/src/lib/seed.ts`).

## Product

- Dashboard with document activity, totals, and recent documents.
- CRUD for companies, customers, products.
- Document generation and listing (invoices, delivery notes, weighbridge tickets, waste transfer notes, remittance advice) by document type.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- This project was imported from GitHub with `artifacts/*` and `.replit-artifact/artifact.toml` already on disk, but the platform's artifact/workflow registry didn't know about them (fresh import = empty registry). Fix: call `verifyAndReplaceArtifactToml` on any one artifact's `artifact.toml` (even with unchanged content) to trigger full re-registration of all artifacts + workflows. See memory for details.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
