---
name: Restoring a project from a zip export
description: How to handle a previous project zip export where lib/api-spec/openapi.yaml is a stub but generated codegen output is complete.
---

When restoring this project (Document Generation Portal, an LML/scrap-metal document management app) from a zip export, `lib/api-spec/openapi.yaml` in the export was just the default health-check stub (36 lines) — the real spec used to generate the API was apparently never committed or was lost.

**Why:** Running `pnpm --filter @workspace/api-spec run codegen` against the stub spec regenerates `lib/api-zod` and `lib/api-client-react` back down to just the health check, breaking every route file that imports real Zod schema names (`CreateCompanyBody`, `ListDocumentsQueryParams`, etc.).

**How to apply:** Before running codegen, check whether the export's `lib/api-zod/src/generated/` and `lib/api-client-react/src/generated/` directories already contain the full generated output (they did, ~656 lines). If so, copy those generated directories directly into the workspace instead of regenerating from the stub spec — this restores full functionality immediately. Reconstructing a proper `openapi.yaml` from the generated types is a nice-to-have follow-up, not a blocker for getting the app running.

Also found in this codebase: `artifacts/api-server/src/lib/documentTypes.ts` exports `generateDocNumber(typeKey, count)` but a route imported a non-existent `generateReference` — an orphaned rename. Fixed by counting existing documents of that type and calling `generateDocNumber` directly. An unused `requireAuth.ts` middleware importing `@clerk/express` and a `users.tsx` page importing `@clerk/react` were also leftover from a half-wired auth feature that was never actually connected to any route — removed/stubbed since no Clerk setup exists in this project.
