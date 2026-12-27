# Application source

- app/ contains the React entries, navigation, and workspace layout.
- features/builder/ owns the visual HTML/CSS editor, page tabs, and
  property help. User pages are edited as HTML and previewed in an iframe.
- features/code-editor/ owns files, folders, editing, history, browser
  persistence, and exports. React renders the file tree and filename form.
- features/templates/ owns the React gallery and template import.
- features/documentation/ enhances the static documentation articles.
- shared/ contains workspace types and typed shell DOM lookup.
- styles/ contains CSS in shell/editor/builder/property-help order.

Keep feature-specific code with its feature. Preserve v1 saved data,
use guarded workspace updates from the builder, and keep user scripts
out of the preview.

Run pnpm dev for development, pnpm typecheck for strict checks, and
pnpm build for the static dist/ site. Configuration lives in config/.
