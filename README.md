# Web project

This project has an initial website shell built with plain HTML, CSS,
and JavaScript. It contains a navbar, a main workspace with Project and
Code views, and a footer. Product features and target browsers have not
been chosen yet.

The first completed step is a local HTML, CSS, JavaScript, and browser
API documentation library for use during development.

## Run the website

Open [index.html](index.html) directly in a browser, or run this from
the project root:

```powershell
python tools/serve.py
```

Then open `http://127.0.0.1:5173`. Stop the server with Ctrl+C. There
are no dependencies or build steps. The preview server serves only
`index.html`, `css/`, and `js/`; reference files, artifacts, and Git
metadata are not served. The root index also works on GitHub Pages with
relative asset URLs; hosting has not been enabled by this task.

Project is the default view with a visual HTML builder. Code contains a
working file list and text editor. Click the tabs or use Left/Right,
Home, and End while a tab is focused. Switching views retains their DOM
and only exposes the selected panel. The navbar contains only a disabled
global settings icon, and the footer is blank.

## Visual website editor

- Project and Code share the same browser workspace. Select an HTML
  file, create a missing **index.html**, or use **+ New page**. Creating
  HTML through either tab adds a sibling `styles/` folder and
  `<page>-style.css`, linked from the HTML. Imports retain their
  original source; the first visual edit creates a page stylesheet if
  needed.
- Add div/p/a with the palette. Drag onto a container to nest, onto
  other elements to place after them, or onto the blank page to place at
  the root. Select an element on the canvas; click blank space to
  deselect. Cyclic nesting is rejected. Dragging uses document flow, not
  absolute positioning.
- Selected-element **Properties** appear below the canvas; scroll down
  to edit text, class names, global HTML attributes, link-specific
  attributes, layout, spacing, sizing, typography, backgrounds, and
  borders. Expand each group as needed. Advanced fields support
  additional attributes as JSON and browser-supported CSS declarations;
  not every CSS property has a dedicated widget. Event handlers remain
  editable in Code, and never run in preview.
- Each property has a subtle gray information button: hover, focus, or
  tap it for an explanation; Escape dismisses the helper. Fixed-choice
  attributes and selected CSS keyword properties use dropdowns with a
  Not set option. Existing nonstandard values remain selectable;
  free-form values such as URLs, class names, and lengths stay editable.
- New elements receive unique tag-based classes (`div1`, `p1`, `a1`).
  Visual edits migrate existing inline styles to class rules in the
  linked page stylesheet, preserving unrelated CSS. Properties operate
  on the first class's exact rule, not the complete computed cascade;
  shared classes intentionally share styling. Original user CSS may
  still affect results.
- Resize with the corner handle or numeric dimensions. Sizes are clamped
  against the current parent's box. Generated styles constrain width and
  clip child overflow within parents, including in exported pages.
  Parent clipping can hide oversized content; arbitrary advanced CSS and
  unusual layouts are not a complete browser-independent constraint
  system.
- Visual HTML/CSS changes share undo/redo and autosave. Undo refuses to
  overwrite a paired stylesheet that has subsequently been edited
  separately. Structural HTML uses the Code indentation preference;
  mixed inline content is preserved. Browser parsing can normalize
  malformed HTML.
- **Preview website** hides the palette, outlines, badges, handles, and
  properties. The sandbox blocks scripts, event handlers, embedded
  frames, remote resources, forms, and navigation. Workspace stylesheet
  links are resolved relative to each page. External CSS imports and
  assets are not bundled.
- Export lives in Code. **Export Project** downloads `website.zip` with
  all files and empty folders; the down-arrow beside each file exports
  that file alone. The old independent builder storage is left untouched
  and unused.

## Code editor

- Create folders with the **folder-plus icon** beside **+**. Select a
  folder to create inside it, or select the **Files** heading to create
  top-level folders. New Folder shows the selected parent as plain path
  text and asks only for a simple name; cancel and select another folder
  to change the destination. The newly created folder becomes selected
  for further nesting.
- Click folders to expand/collapse them. Right-click a folder, press
  Shift+F10 on it, or use its **⋯** button for New file, New folder,
  Rename folder, and Delete empty folder. Right-click unused space in
  the Files pane for actions on the currently selected folder;
  right-click the Files heading for root-level actions. Menus support
  Up/Down, Home/End, and Escape; the icon and ⋯ controls also work
  without a mouse.
- Folders, including empty folders, persist in browser storage. Existing
  files saved with directory paths are automatically grouped into
  folders while preserving their contents and IDs. Renaming/moving a
  folder updates the paths of its contents. Non-empty folders cannot be
  deleted through the folder menu; attempting it explains that contents
  must be moved or deleted first. Empty-folder removal has no undo.
- Create files with **+**, **Create file**, or a folder menu. Switch
  files from the tree. Hover/focus a file row for pencil rename/move,
  down-arrow export, and delete icons. Folder rows also have rename and
  delete icons. Drag files/folders onto folders or the Files
  heading/blank pane for root placement; moves reject collisions and
  cycles. Relative HTML href/src references to known workspace files are
  updated; CSS url(), JavaScript references, and arbitrary textual
  references are not rewritten. File deletion asks for confirmation;
  **Undo delete** restores the latest deletion until reload, unless its
  name conflicts with another file or folder.
- Use **Import** in the utility bar below the editor, then **Choose
  files** or **Choose folder**. Both import UTF-8 text files up to 1 MiB
  each into the selected destination. Folder imports preserve the chosen
  folder name and nested paths; empty folders are not supplied by the
  browser picker. Unsupported browsers retain file import. Duplicate
  names, invalid names, binary content, and larger files are skipped
  with a message. Imported line endings are normalized to LF.
  Single-file exports use the basename; project ZIP exports retain all
  paths.
- Type in the monospace editor with line numbers, cursor position,
  automatic indentation on Enter, Tab indentation, and Shift+Tab
  outdent. Press Escape then Tab to move keyboard focus out of the
  editor. Ctrl/Cmd+Z undoes; Ctrl/Cmd+Shift+Z or Ctrl+Y redoes. Undo
  history is per file, bounded to 100 states, and lasts until reload.
- The blue circular **sliders icon** opens editor settings for font
  size, indentation width, and line numbers. It is intentionally
  different from the navbar gear.
- **Clear workspace**, beside Import, asks for confirmation before
  removing all browser-workspace files, folders, and editing history.
  Editor preferences are kept. This cannot be undone; download anything
  needed first. Clearing also cancels pending imports.
- A circular spinner appears beside **Saving…** for at least one 700ms
  rotation and finishes on a rotation boundary before a green checkmark
  appears beside **Saved in this browser**. Writes are not delayed;
  errors replace the spinner immediately. Reduced-motion preferences are
  respected.
- Pencil icons on file/folder rows open Rename on hover or keyboard
  focus; touch devices always show them. The new-folder parent path has
  a subtle highlighted background. Destination and editor shortcut
  helper texts are removed from the interface; keyboard shortcuts remain
  supported.
- File contents and preferences autosave after a short delay in this
  browser's `localStorage`; Ctrl/Cmd+S saves immediately. They are not
  written to the project's filesystem or synchronized to a server. Use
  Download to export files you want to keep elsewhere.

Use the same browser and local server address to return to the saved
workspace. Browser data clearing, private browsing, storage quotas, or a
different origin can affect persistence. Prefer the local HTTP server
over opening a `file:` URL when persistence matters. Save failures are
shown in the status area; unreadable saved data is left untouched. A
conflicting save in another tab pauses saving in this tab; download
unsaved work and reload before continuing.

The editor is a lightweight text editor, not a compiler or full IDE:
syntax highlighting, completion, code execution, and server storage are
not implemented yet. Project provides an isolated HTML/CSS preview.

## Project map

| Path | Purpose |
| --- | --- |
| [index.html](index.html) | Semantic page structure and the two workspace panels. |
| `README.md` | Tracked project map, usage guidance, and change history. |
| [css/shell.css](css/shell.css) | Theme, page shell, navigation, and base responsive layout. |
| [css/editor.css](css/editor.css) | Code editor, explorer, shared buttons/dialogs, and save feedback. |
| [css/builder.css](css/builder.css) | Project canvas and properties panel. |
| [css/property-help.css](css/property-help.css) | Property labels, info icons, and tooltips. |
| [js/app.js](js/app.js) | Accessible tab selection and keyboard navigation. |
| [js/builder.js](js/builder.js) | Shared HTML-file canvas, isolated HTML/CSS preview, element drag/drop, resizing, and properties. |
| [js/editor.js](js/editor.js) | File operations, editing, history, browser persistence, and editor preferences. |
| [js/property-help.js](js/property-help.js) | Property explanations, keyword options, and accessible information helpers. |
| [js/export.js](js/export.js) | Dependency-free ZIP generation and browser downloads. |
| [tools/serve.py](tools/serve.py) | Local HTTP preview restricted to public assets. |
| [css/README.md](css/README.md) | Stylesheet ownership and cascade order. |
| [js/README.md](js/README.md) | Script ownership and loading order. |
| [config/README.md](config/README.md) | Formatter/editor configuration and invocation. |
| [tools/README.md](tools/README.md) | Local preview server usage and limits. |
| [documentation/README.md](documentation/README.md) | Documentation sources, organization, usage, and coverage limits. |
| [documentation/index.html](documentation/index.html) | Searchable local document index. |
| `documentation/html/` | HTML standards and the MDN HTML source section. |
| `documentation/css/` | CSS standards, MDN CSS content, and the complete pinned CSSWG source repository. |
| `documentation/javascript/` | ECMAScript standards, MDN JavaScript content, and browser API references. |
| `documentation/shared/` | Supporting MDN references, compatibility data, and structured metadata. |
| `documentation/sources/` | Original archives, pinned revisions, file inventories, and download history. |
| `documentation/tools/` | Python scripts to download and verify the library. |

The downloaded `documentation/` library and generated
`.agents/codex-01/artifacts/` previews are local-only and excluded from
Git. A fresh clone does not include it.

## Agent instructions

Read `.agents/AGENTS.md` before project edits when that local file is
present. codex-01 instances also read
`.agents/codex-01/AGENTS-codex-01.md`. Both files are ignored by Git;
this README is the tracked project reference and remains available in
fresh clones.
The ignored .agents/codex-01/ area is reserved for this agent's scratch
work by convention; this does not provide OS-enforced exclusive access.
Versioned agents/ and ignored .agents/ serve different purposes.

## Formatting

Follow PEP 8 for Python. Other source files use four-space indentation
and a 79-column code target where their syntax permits; wrap prose and
comments at 72 columns where practical. HTML keeps its regular Prettier
layout with four-space nesting: do not put every attribute on its own
line or wrap text solely to meet PEP 8 widths. Preserve meaningful
whitespace and literal contents. Indivisible URLs, literals, and Markdown
tables may exceed width targets. Editor and formatter settings live in config/. Prettier commands from
the project root must pass `--config config/.prettierrc.json` plus both
`--ignore-path .gitignore` and `--ignore-path config/.prettierignore`.
EditorConfig discovers settings
only in the file's directory or an ancestor, so config/.editorconfig
does not automatically affect sibling project files. No runtime
dependency was added. Leave the ignored upstream reference library unchanged.
## Configuration files

The editor and formatter files are grouped in [config/](config/).
Because EditorConfig searches upward from each edited file, its file in
config/ is not automatically applied to root `index.html`, `css/`, or
`js/`. Prettier accepts the relocated files through explicit paths:

```powershell
npx prettier --config config/.prettierrc.json `
    --ignore-path .gitignore --ignore-path config/.prettierignore `
    --write index.html css js
```

## Source organization

- Root css/ and js/ contain application source. Styles load in
  shell/editor/builder/property-help order; preserve this order because
  later rules intentionally override earlier layout rules.
- Deferred scripts load in app/export/editor/property-help/builder
  order. The editor owns persistence and exposes the workspace API; the
  builder consumes it. Coordinate shared-file and API changes when
  multiple agents work together.
- Source uses four-space indentation, expanded CSS declarations, and
  readable JavaScript statements with comments around non-obvious
  behavior. HTML uses a 100-column Prettier layout with four-space
  nesting; attributes wrap naturally. No formatter runtime dependency or
  build step was added. Never format the mirrored reference library.
- Store screenshots and verification outputs in
  .agents/codex-01/artifacts/. All of .agents/ is ignored and excluded
  from the preview server. Generated user page styles still use
  styles/<page>-style.css inside the browser workspace.

## Using the documentation

Open `documentation/index.html` in a browser, or search specific folders
with `rg`. Read the matching source pages and consult compatibility data
for the browsers the project eventually targets.

```powershell
rg -n -i "grid-template-columns" documentation/css/mdn
rg -n "Promise.all" documentation/javascript/mdn
rg -n -i "fetch" documentation/javascript/web-api/mdn
```

Documentation maintenance uses Python 3.12 or later, with no third-party
Python packages:

```powershell
# Verify the existing local snapshot; no network required.
python documentation/tools/verify.py

# Retry downloads and rebuild indexes, reusing matching cached downloads.
python documentation/tools/sync.py

# Explicitly update to current upstream versions; requires internet access.
python documentation/tools/sync.py --refresh
```

Refreshing overwrites generated/downloaded files and can transfer
substantial data. Run it when a documentation update is needed, rather
than as a routine application check. Keep project notes outside the
downloaded source trees.

The initial snapshot contains 401 standards/reference documents and
14,794 MDN pages, occupying approximately 758 MiB. These are snapshot
counts; [manifest.json](documentation/manifest.json) and
[verification.json](documentation/verification.json) record the actual
inventory and latest verification result.

This is a source library, not a fully rendered offline website. Some
assets and live examples require internet access; MDN macros remain in
source form. Historical published CSS2/CSS22 editions are only partially
mirrored because of rate limits, while the full current CSS2 draft and
source are included. The published SVG2 file is a table of contents. See
the documentation README for full coverage details.

## Keeping project history

After each logical project change, add a dated entry below describing
what changed, why, how it was checked, and any unresolved limitations.
Update the latest checkpoint in `.agents/AGENTS.md` when available, and
revise its durable instructions when new decisions or lessons warrant
it. One entry can cover a related batch of file edits; an entry does not
require another entry merely to describe itself.

Keep this README's setup and project map current as application code is
added. Record actual decisions and results, not assumptions or planned
work presented as completed work.

## Change log

### 2026-12-07 - Folder guides and local agent notes

- Added README guides to css/, js/, config/, and tools/ to explain file
  ownership, load order, and usage. Moved AGENTS.md and the codex-01
  continuity file under ignored .agents/ as requested.
- Updated this tracked README to preserve the project map and explain
  that agent instruction files are local-only and absent from Git clones.
  No application checks were run for this documentation and file move.


### 2026-12-07 - Group formatter configuration

- Moved .editorconfig, .prettierignore, and .prettierrc.json into
  config/ to reduce root clutter. Updated shared and codex-01 instructions
  and documented Prettier's explicit paths, including the root .gitignore
  so local-only folders remain excluded.
- EditorConfig searches ancestor directories, so the moved file will not
  automatically configure sibling source files. No application checks
  were run for this organizational documentation change.


### 2026-12-07 - HTML formatting guidance

- Returned index.html to the project's regular readable formatter layout,
  keeping four-space indentation. Added an HTML-specific Prettier width
  and clarified in agents/AGENTS.md that HTML attributes should wrap
  naturally instead of following Python line-length rules.
- No checks were run because this changed formatting and documentation
  only. TypeScript/framework choices remain open.


### 2026-12-07 - Agent work areas and formatting conventions

- Moved shared instructions to agents/AGENTS.md and added
  agents/AGENTS-codex-01.md for future work instances. README explicitly
  links the nested instructions so root-level work can find them.
- Moved local artifacts into .agents/codex-01/ and replaced /.codex/
  with
  a documented /.agents/ ignore rule. Ownership is a convention only.
- Applied four-space formatting, a 79-column code target, and 72-column
  prose/comment wrapping to project-owned files; HTML uses regular
  formatter layout and four-space nesting. Added editor/formatter
  configuration; preserved upstream mirrors and meaningful literal text.
- Restored index.html to regular formatter layout with four-space nesting.
  HTML uses natural attribute wrapping and has a Prettier-specific width.
- Validation: JavaScript syntax, Python parsing/semantic comparison,
  JS/CSS semantic comparisons, HTML token comparison, local links,
  ignore
  rules, and whitespace checks all passed.
  No new browser feature regression matrix or commit/push.


### 2026-12-07 - Source organization and readable formatting

- Moved application source to root js/ and css/, updated index.html and
  the restricted preview server, and removed the empty assets directory.
  Split CSS into shell, editor, builder, and property-help files in
  original cascade order.
- Moved local artifacts to .codex/artifacts/ and replaced the ignore
  rule with /.codex/. Formatted all application JS/CSS and added
  function/section comments without changing behavior. Reference-library
  files were untouched.
- Validation: all five node --check checks and git diff --check passed.
  Parsed JavaScript comparisons confirmed equivalent logic, ignoring
  comments, positions, and equivalent object-key quoting. Parsed CSS
  comparisons confirmed unchanged declarations/rules/order. Browser
  loaded all four stylesheets and switched tabs without JS errors. HTTP
  entry/nine-asset checks passed; private files, traversal, and
  directory listings returned 404. Ignore rules verified. No new full
  feature or cross-browser regression matrix; no commit or push.


### 2026-12-06 — Property explanations and dropdowns

- Added an original, understated gray SVG info icon beside every
  property, including link and advanced fields, with hover/focus/tap
  explanations and Escape dismissal. Kept help metadata in
  property-help.js.
- Added dropdowns for enumerated HTML attributes and suitable CSS
  keywords. Retained existing values outside the suggested list, and
  included CSS selects in the guarded save flow.
- Validation: Node syntax checks and git diff --check passed. Local
  browser confirmed explanations on activation, Escape dismissal, help
  coverage for all 99 link-element fields, and HTML/CSS dropdown changes
  reaching Code. Temporary browser test content cleared. Hover behavior
  was inspected in source; automated hover was unavailable.
  Cross-browser and touch-device testing remain unverified.

### 2026-12-06 — Completion review and property preservation

- Reviewed all requested features against the existing uncommitted
  changes. Fixed properties losing percentage sizes and empty boolean
  attributes during unrelated edits; preserved existing event-handler
  source attributes without exposing or executing them in preview. Size
  fields now accept CSS units and validate before changing the model.
  Encoded generated stylesheet URLs for page names containing URL
  punctuation.
- Final validation: `node --check` passed for all four assets/js
  scripts; `git diff --check` passed. Browser verified percentage width
  and itemscope retention across repeated edits, preview/property
  visibility, parent-limited corner resizing, and clear returning to the
  empty state (including tests from the preceding session). Entry
  asset-path checks and HTTP tests confirmed public assets return 200
  while documentation, Git metadata, and traversal paths return 404.
  Previous ZIP CRC/content/Unicode/empty-directory checks passed; the
  in-app browser did not report a completed download, so delivery is
  still unverified.
- Temporary browser test files cleared; preview server stopped.
  Screenshot: artifacts/final-properties.png. The user subsequently
  requested committing and pushing this completed feature batch without
  assistant attribution. The existing commit was already pushed
  successfully as part of merge 4e2d7870 before these changes; a later
  read-only remote recheck was unavailable due to network access.

### 2026-12-05 — Root entry, properties, stylesheets, and explorer moves

- Before project edits, merged the remote artifact deletion with the
  user's `5860ce7c` commit and pushed main successfully (`4e2d7870`).
  New application changes remain uncommitted.
- Moved the entry point to root index.html and assets into assets/css
  and assets/js; added a restricted Python preview server. Removed the
  requested outline/drop selector/helper text and Project root label.
- Added a selection-only properties section below the canvas, broad
  HTML/CSS controls and advanced fields, default/editable classes,
  paired stylesheets, New page, parent size limits/clipping, and paired
  CSS undo protection.
- Replaced toolbar file actions with hover/focus icons, added
  whole-project ZIP export, and pointer-based file/folder dragging.
  Relative HTML links follow moves and renames.
- Validation: Node syntax and git whitespace checks passed. Browser
  verified HTML/CSS creation, class/text edits, numeric width limiting,
  nested folder and file moves, root moves, relative stylesheet updates,
  CSS-only undo, and reload persistence. Python zipfile independently
  verified generated ZIP CRCs, Unicode paths, content, and empty
  directories. In-app download delivery, touch/cross-browser behavior,
  storage errors, and arbitrary CSS layouts remain unverified.
  Additional final checks are recorded in AGENTS.md.

### 2026-12-05 — Shared HTML/CSS visual workspace

- Checked the uncommitted state against this chat's prior edits after
  the user clarified the rollback request. No distinct changes from
  another agent were identified; retained the existing work and artifact
  exclusion.
- Replaced separate builder storage with an editor workspace bridge.
  Added HTML file selection and optional index.html creation; visual
  edits share Code history/autosave, and Code edits refresh the canvas.
  Export remains in Code only.
- Added sandboxed HTML/CSS rendering, relative workspace stylesheet
  resolution, drag-and-drop for palette tags and existing elements,
  before/inside/after placement, corner resizing with inline CSS, and a
  guide-free preview mode. Generated structural indentation follows
  editor preferences without rewriting mixed inline content.
- Validation: JavaScript syntax and whitespace checks passed. Desktop
  browser checks covered both sync directions, styled code rendering,
  mixed markup retention, existing-element and palette dragging, resize
  values in Code, file selection, linked CSS, disabled scripts, preview
  toggling, undo/redo, reload persistence, and clear returning to the
  empty state. Temporary test files removed. Previews:
  artifacts/linked-builder.png and artifacts/linked-preview.png. Touch
  dragging, responsive layouts, CSS imports/remote assets, export
  delivery, and storage-failure simulation remain unverified or
  unsupported as described above. No commit or push.

### 2026-12-05 — Visual HTML starting point

- Replaced the empty Project canvas with an element palette, hierarchy
  outline, selectable canvas, and inspector for div/p/a. Added text/link
  editing, parent changes, sibling ordering, subtree removal, undo/redo,
  separate persistence, and standalone HTML export. No CSS design
  controls or Code synchronization yet.
- Ignored /artifacts/ and removed existing previews from Git's index
  while keeping local files. These index removals and all feature
  changes remain uncommitted as requested.
- Validation: builder/editor syntax and diff whitespace checks passed.
  Browser verified nesting, text/link editing, invalid link rejection,
  sibling reorder, parent changes, undo, subtree deletion/recovery, and
  persistence. Isolated model validation checked cycles, missing
  parents, duplicate IDs, permitted tags, and safe link protocols.
  Screenshot: artifacts/html-builder.png. Native export delivery,
  storage failures, and responsive/cross-browser behavior were not
  tested. Temporary page elements removed; preview server stopped.

### 2026-12-05 — Repository starting point

- Prepared the website, project notes, and previews for the requested
  starting-point commit. Excluded the downloaded documentation library
  from the Git snapshot while retaining local files.
- Preserved earlier local commits on a backup branch because they
  contain the reference library and an oversized archive; the empty
  remote receives a clean starting-point history.
- Validation: JavaScript syntax and diff whitespace checks passed.
  Checked the staged snapshot excludes documentation. Push status is
  reported separately after the remote operation.

### 2026-12-05 — Combined file and folder import

- Replaced Import files with one Import control offering Choose files
  and Choose folder. Captures the selected destination when opened;
  directory input preserves relative paths and the chosen root folder.
- Shared validation skips duplicates, file/directory conflicts, invalid
  paths, binary/non-UTF-8 files, and files over 1 MiB. Clear invalidates
  pending reads. Empty folders cannot be obtained from this picker;
  unsupported browsers retain file selection.
- Validation: JavaScript syntax passed. Isolated importer checks passed
  for nested structure, selected destination, contents/LF normalization,
  standalone files, duplicates, invalid paths, binary rejection,
  ancestor conflicts, and clear cancellation. Browser verified dialog
  choices, support detection, destination, and cancellation; native OS
  picker delivery was not automated. Saved artifacts/import-options.png;
  no user data modified; preview server stopped.

### 2026-12-05 — Remove blue explorer highlights

- Removed blue selection backgrounds and text from Project root,
  folders, and files shown in the supplied screenshot. Selected rows now
  use slightly heavier neutral text with a transparent background;
  rename hover uses neutral gray.
- Kept keyboard focus outlines, selection semantics, and hover rename
  controls. Reviewed the affected CSS rules; no JavaScript or storage
  changes. Browser visual verification was not run for this CSS-only
  adjustment.

### 2026-12-04 — Rename shortcuts and save feedback

- Removed the new-folder destination instruction and editor
  keyboard-help line, including the removed element's ARIA reference.
  Kept keyboard behavior and documented shortcuts.
- Gave the plain folder path a restrained background, border accent, and
  stronger text contrast. Added accessible pencil rename controls on
  file/folder rows, revealed on hover/focus and always visible on touch.
- Saving feedback now lasts at least one 700ms rotation and completes on
  a rotation boundary; actual writes still occur immediately. Added a
  green saved checkmark. New edits cancel pending success feedback;
  errors remain immediate.
- Validation: script syntax passed; isolated timer checks passed for
  minimum duration, rotation boundaries, immediate errors, and canceling
  stale success on new edits. Browser checks verified folder and file
  rename with content retention, removed helper texts, plain highlighted
  path, and saved checkmark state. Test data was cleared and preview
  server stopped. Preview: `artifacts/clearer-folder-path.png`. No
  storage-failure browser simulation or new cross-browser checks.

### 2026-12-04 — Workspace controls and folder deletion

- Fixed empty-area context menus to target the containing folder and
  captured the menu target for deletion. Prevented menu focus from
  scrolling, and made non-empty deletion show an explanation instead of
  silently disabling the action.
- Removed the Adding to indicator. New Folder now displays a plain
  parent path, with no disabled dropdown. File and rename/move pickers
  remain available.
- Moved Import files to a utility bar below the editor, beside a
  confirmed Clear workspace action. Clear removes files, folders,
  history, and deletion recovery while preserving preferences; pending
  imports cannot repopulate a cleared workspace. Storage
  conflict/unreadable-data protection remains active.
- Added a circular Saving animation with reduced-motion support.
- Validation: JavaScript syntax passed. Browser checks verified deletion
  through an empty area's mouse context menu after selecting root,
  non-empty deletion protection, plain path display, spinner start/stop,
  clear cancellation, confirmed clear and empty state after reload, and
  no horizontal overflow at 390px. Existing import/export delivery and
  storage-failure scenarios were not retested. Temporary test data was
  cleared and the preview server stopped.

### 2026-12-04 — Selected-folder creation destination

- Fixed the Files pane background menu resetting the destination to
  root. It now retains the selected folder; Project root has its own
  explicit right-click action.
- New Folder captures the selected destination when opened and displays
  it as a fixed parent, preventing accidental placement elsewhere. File
  and folder move dialogs retain their editable parent picker.
- Validation: `node --check assets/js/editor.js` passed. Browser checks
  verified root creation, toolbar child creation, background-menu nested
  creation, explicit root context actions, and the enabled rename/move
  picker. Temporary test folders were removed and the preview server
  stopped. Saved `artifacts/selected-folder.png` showing the selected
  destination. Existing storage and editor limitations remain unchanged.

### 2026-12-04 — Interactive folder explorer

- Replaced the flat file list with nested, collapsible folders and
  folder icons. Added a folder-plus action, a selected destination
  indicator, and root selection.
- Added mouse right-click, keyboard Shift+F10, and touch-friendly ⋯
  menus for creating files/subfolders, renaming or moving folders, and
  deleting empty folders. New/rename dialogs use a parent-folder picker
  instead of requiring directory strings.
- Extended the existing storage format with a `folders` array, including
  empty folders. Legacy file paths infer folders on load; file IDs and
  contents stay intact. Folder rename/move updates descendants and
  rejects name conflicts; non-empty deletion is disabled and guarded.
- Validation: JavaScript syntax checks passed. Browser checks covered
  nested creation, file creation/editing in a folder, right-click and
  keyboard menus, rename propagation, moving files, duplicate rejection,
  collapse/expand, empty-folder deletion, and reload persistence. The
  390px viewport had no horizontal page overflow; desktop layout was
  also inspected. Initialization checks verified legacy path migration,
  content/ID preservation, nested empty-folder restoration, and invalid
  saved-folder handling.
- Removed temporary browser test files/folders after checking. Saved
  `artifacts/folder-tree.png` as a preview of the test layout. No
  deployment or new dependencies were added.

### 2026-12-04 — Working Code editor and editor settings

- Added file creation, switching, renaming, import/export, confirmed
  deletion, and recovery of the latest deleted file. Render file names
  as text and reject duplicate or invalid paths.
- Added a monospace editor with line numbers, auto-indent,
  indent/outdent, per-file undo/redo, cursor status, and local autosave.
  Preserved the blank Project canvas and existing navbar/footer layout.
- Added a distinct circular sliders icon for functional editor
  preferences; font size, indentation width, and line-number visibility
  persist with the workspace.
- Added storage validation, visible save-error states, and cross-tab
  overwrite protection. The workspace remains browser-local with no
  backend or code execution.
- Validation: JavaScript syntax checks passed. Browser checks covered
  creation, typing, auto-indent, Tab/undo, duplicate rejection, file
  switching, rename, delete/recovery, UTF-8 import, persisted
  contents/preferences after reload, and desktop/narrow layouts. Removed
  temporary test files and restored default preferences afterward. The
  in-app browser did not report a download event, so downloaded-file
  delivery was not verified. Quota and cross-tab failures were reviewed
  in code, not simulated in-browser.
- Saved an editor/settings preview in `artifacts/code-editor.png`; it
  shows temporary verification files, not preloaded application content.

### 2026-12-04 — Initial website hierarchy

- Added a navbar, main workspace, and blank footer. Added a settings
  gear placeholder in the otherwise empty navbar.
- Implemented Project/Code tab switching: one Project canvas and a
  separate Code view with Files and editor areas. Kept all content areas
  empty for later development.
- Chose dependency-free HTML/CSS/JavaScript under `app/` for this
  structural stage; added responsive layout, selected-tab semantics,
  focus styles, and keyboard navigation.
- Validation: `node --check assets/js/app.js` passed; local HTTP
  requests returned 200 for the page and assets. Browser checks
  confirmed pointer activation, keyboard activation/navigation, and one
  visible panel at a time. The Code view had no horizontal overflow at
  the observed 319px viewport. Settings and editing are intentionally
  placeholders; no backend or deployment was added.

### 2026-12-04 — Project context and working instructions

- Created this root README and `agents/AGENTS.md` to preserve project
  context across development sessions.
- Established a per-change history and checkpoint workflow, including
  recording validation and unresolved issues.
- Checked the existing directory layout and documentation
  manifest/verification report; checked local Markdown links in the new
  files. No application tests apply to these documentation-only changes.

### 2026-12-04 — Initial documentation library

- Created separate HTML, CSS, and JavaScript documentation folders, plus
  shared references and provenance records.
- Downloaded official standards, the full English MDN source tree,
  browser compatibility data, and CSSWG source files; added a searchable
  index and download/verification scripts.
- Verified 23,265 files successfully and confirmed extraction of all
  16,338 English MDN source files in the pinned archive.
- Recorded historical W3C download gaps and offline-rendering
  limitations instead of treating the collection as an exhaustive mirror
  of every linked resource.
