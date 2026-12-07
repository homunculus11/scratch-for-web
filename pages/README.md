# Additional website pages

Root index.html is the workspace entry. learn.html and documentation.html
are additional site pages with headings and placeholder comments.

Use relative navbar and stylesheet links so built pages work under a
GitHub Pages repository path. Each page marks its current navbar link
with aria-current="page". Keep the shared navbar markup consistent.

Add future pages to the explicit HTML list in config/vite.config.ts.
These pages are separate documents: saved workspace files persist, but
in-memory state may reset on return. Do not load the editor entry script
on a page that does not contain its required controls. The Documentation
page is separate from the private, ignored documentation/ reference tree.
