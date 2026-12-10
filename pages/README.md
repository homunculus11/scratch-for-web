# Website pages

learn.html is the navbar-only Learn page. documentation.html opens the HTML
reference. documentation/ contains HTML and CSS guides, reference entries,
search, examples, source notes, and licensing information.

Documentation loads src/styles/documentation.css and the independent
src/features/documentation/navigation.ts module. Tools and Contents are
separate native disclosures. Phone layouts collapse both; tablets keep
Contents beside the article; desktop layouts show three columns. Navigation
and table scrolling remain usable without JavaScript. Search requires it.

Use relative links for repository-path hosting. Vite recursively discovers
HTML entries below pages/. Do not load the workspace editor on these pages.
The root documentation/ directory is an ignored private upstream mirror.

The tracked HTML is the content source. Historical generators in another
agent's ignored work area are not a reproducible public pipeline. After
using one, reconcile article changes and run:

```powershell
python tools/update-docs-shell.py
python tools/check-documentation.py
pnpm typecheck
pnpm build
```

The checker covers every local link, fragment, search target, duplicate ID,
page heading, and independent menu. Keep source and modification notices
when editing MDN adaptations. documentation/licenses.html describes the
existing content licenses and scope; it does not license application code.
