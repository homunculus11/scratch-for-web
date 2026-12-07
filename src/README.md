# Application source

- app/main.ts is the module entry loaded by root index.html. It imports
  app/tabs.ts for workspace tabs and features/builder/builder.ts.
  The navbar uses regular links to HTML documents in root pages/.
- features/builder/ owns the visual HTML/CSS editor and property help.
  It imports codeWorkspace from features/code-editor/editor.ts.
- features/code-editor/ owns files, folders, editing, history, browser
  persistence, and exports. editor.ts imports its sibling export.ts.
- shared/ contains workspace/history types and typed shell DOM lookup.
- styles/ contains CSS in shell/editor/builder/property-help order.

Keep feature-specific code with its feature. Shared code must not
import features or application startup. Keep persistence in the Code
editor and use guarded workspace updates from the builder. Preserve
v1 saved data and never execute user scripts in the preview.

Run pnpm dev for development, pnpm typecheck for strict checks, and
pnpm build for the static dist/ site. Configuration lives in config/.
Use four-space indentation. React remains a possible future addition.
