# Editor and formatter configuration

This folder contains `.editorconfig`, `.prettierignore`, and
`.prettierrc.json`. See the root README's Formatting section for the
style conventions and the command to invoke Prettier from the project
root with these relocated files.

EditorConfig discovers files by walking from an edited file toward its
parent directories. Since this file is inside `config/`, it does not
automatically configure sibling project folders. Prettier accepts an
explicit config and ignore path through its CLI options.

TypeScript and Vite configuration also live here:

- tsconfig.json checks src/ and vite.config.ts with strict typing and
  no emitted files. Browser types apply to the application modules.
- vite.config.ts keeps relative production URLs for GitHub Pages,
  localhost port 5173, and exclusions for private/reference files.
  Build inputs and dependency scanning use index.html, pages/learn.html,
  and pages/documentation.html. Add new HTML pages to this explicit list.
- pnpm dev, pnpm build, pnpm preview, and pnpm typecheck pass these
  configuration paths explicitly. pnpm format uses the local Prettier
  dependency with the relocated formatter configuration.

The root package.json and pnpm-lock.yaml are package-manager entry
files and remain in the root. node_modules/ and dist/ are ignored.
