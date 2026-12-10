# Development tools

Use pnpm dev for TypeScript development and pnpm build for production.
serve.py is an optional Python preview server for the built output:

```powershell
pnpm build
python tools/serve.py
```

Open http://127.0.0.1:5173 and stop with Ctrl+C. It serves only
built dist/index.html, direct HTML files in dist/pages/, and dist/assets/
files, with directory listings
blocked. It does not transpile TypeScript. Run pnpm build again after
source changes. pnpm preview is the equivalent Vite preview command.

## Documentation maintenance

python tools/check-documentation.py checks all pages, local links and
fragments, search targets, duplicate IDs, headings, and separate menus.
It exits unsuccessfully on errors.

python tools/update-docs-shell.py migrates legacy generated pages to the
shared module, native menus, table scroll regions, and attribution footer.
It preserves article content. Review its diff after using an old generator;
the tracked HTML remains authoritative.
