# Editor and formatter configuration

This folder contains `.editorconfig`, `.prettierignore`, and
`.prettierrc.json`. See the root README's Formatting section for the
style conventions and the command to invoke Prettier from the project
root with these relocated files.

EditorConfig discovers files by walking from an edited file toward its
parent directories. Since this file is inside `config/`, it does not
automatically configure sibling project folders. Prettier accepts an
explicit config and ignore path through its CLI options.
