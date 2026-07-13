---
name: Restoring a project from a zip/git export
description: How to bring back artifact/workflow registration after importing a pnpm-workspace project whose files existed before but whose platform registry is empty.
---

- Exported/re-imported projects can have stale/stub `openapi.yaml` while generated codegen output is still complete; use the generated files directly instead of re-deriving the spec.
- A GitHub/zip import can carry `artifacts/<slug>/.replit-artifact/artifact.toml` files on disk while the platform's artifact + workflow registry is completely empty (`listArtifacts()` returns `[]`, no workflows exist), even though the code is a fully-built app.
  **Why:** artifact/workflow registration lives in Replit's own platform DB, not in git — it isn't carried over by a plain file import.
  **How to apply:** don't try to `createArtifact()` again (fails, dir exists) and don't hand-roll `configureWorkflow` for these services. Instead, copy any one artifact's `artifact.toml` unchanged to a sibling temp file and call `verifyAndReplaceArtifactToml({ tempFilePath, artifactTomlPath })` on it — this triggers a full reconciliation that registers *all* artifacts in the repo (not just the one touched) and creates their managed workflows. Then use `WorkflowsRestart` normally.
