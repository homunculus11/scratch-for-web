# Web project

This project has an initial website shell built with HTML, CSS, and
strict TypeScript modules. Vite serves development source and builds a
static website. React is a possible future step; no UI framework has
been introduced. It contains a navbar, a main workspace with Project and
Code views, and a footer. Product features and target browsers have not
been chosen yet.

The first completed step is a local HTML, CSS, JavaScript, and browser
API documentation library for use during development.

## Run the website

Install Node.js 22.12 or newer and pnpm 11, then run from the root:

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://127.0.0.1:5173`. Stop the server with Ctrl+C. Keep this
origin to retain access to your existing browser workspace. TypeScript
source requires the dev server; opening source index.html directly no
longer runs the application.

```powershell
pnpm typecheck
pnpm build
pnpm preview
```

`build` runs strict type checking before bundling into ignored `dist/`.
`preview` serves that build on the same address (stop dev first).
Alternatively, `python tools/serve.py` serves the built `dist/` files.
Publish the contents of `dist/` to GitHub Pages, including its index.html;
relative asset URLs support repository subpaths. Publishing the source
root directly is no longer sufficient.

## GitHub Pages deployment

`.github/workflows/deploy-pages.yml` builds and deploys on pushes to
`main`, or manually from GitHub Actions. It uses Node.js 24 and pinned
pnpm 11.25.0, installs the lockfile without changes, runs type checking
and the Vite build, then uploads only `dist/` to GitHub Pages.
Repository Settings > Pages > Source must be **GitHub Actions**.

The website URL is <https://homunculus11.github.io/scratch-for-web/>.
Relative asset paths support this repository prefix and all three HTML
entries. Source TypeScript, local references, and agent files are not
deployed. Continue using `pnpm dev` locally; opening source HTML through
`file://` does not compile TypeScript or provide an HTTP module origin.

The dev server excludes local references, agent files, Git metadata,
and tooling/configuration paths. Dependency scanning uses only the three declared HTML entries; the reference mirror is not scanned or watched. Production
output contains only the application entry and bundled public assets.

Project is the default view with a visual HTML builder. Code contains a
working file list and text editor. Click the tabs or use Left/Right,
Home, and End while a tab is focused. Switching views retains their DOM
and only exposes the selected panel. The navbar links to Main Page (the workspace), Learn, and Documentation,
with global settings on the right. Learn and Documentation
live in pages/. Learn contains only the navbar; Documentation contains the HTML and CSS reference. Standard links
support browser Back/Forward. Saved files and preferences persist on
return; temporary UI and undo history can reset when the workspace reloads. The footer is blank.

## Visual website editor

- Project and Code share the same browser workspace. Create HTML through
  **+ New page** or Code; both tabs reflect file changes immediately.
  Creating HTML through either tab adds a sibling `styles/` folder and
  `<page>-style.css`, linked from the HTML. Imports retain their
  original source; the first visual edit creates a page stylesheet if
  needed.
- Add div/p/a with the palette. Drag onto a container to nest, onto
  other elements to place after them, or onto the blank page to place at
  the root. Select an element on the canvas; click blank space to
  deselect. Cyclic nesting is rejected. Dragging uses document flow, not
  absolute positioning.
- Selected-element **Properties** open in a floating right-side drawer;
  edit text, class names, global HTML attributes, link-specific
  attributes, layout, spacing, sizing, typography, backgrounds, and
  borders. Expand each group as needed. Advanced fields support
  additional attributes as JSON and browser-supported CSS declarations;
  not every CSS property has a dedicated widget. Event handlers remain
  editable in Code, and never run in preview.
- Common margin and padding controls show Top, Right, Bottom, and Left
  inline with a static unit suffix (px by default); typing a CSS length
  such as `1rem` or `5%` remains supported. Text, background, and border
  colors pair an editable CSS color field with a custom in-page picker. It
  has a square color plane, hue and opacity controls, HEX/RGB/HSL values,
  and preset swatches; edits save and update the canvas automatically. The
  picker can be moved within the viewport. Border width and
  color are separate controls; choosing a positive width makes a border
  solid if no visible border style was set.
- The navbar Settings dialog controls whether Advanced Properties are
  shown and whether advanced CSS length units appear in dropdowns. These
  preferences persist with the browser workspace. Rebuilding property
  controls preserves the drawer's scroll position.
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
- In Project, Ctrl/Cmd+Z undoes and Ctrl+Y or Ctrl/Cmd+Shift+Z redoes
  visual actions, including while the canvas has focus. Text fields keep
  native editing shortcuts; dialogs and clean preview do not trigger
  visual history.
- Focus a page tab and press **Delete** to remove that HTML page. The
  next page becomes active; Ctrl/Cmd+Z restores the deleted page and
  Ctrl+Y or Ctrl/Cmd+Shift+Z deletes it again. Backspace does not delete
  pages. The tab focus ring is suppressed to keep the tab strip neutral.
  Its generated stylesheet is removed with it unless another page uses
  that stylesheet. Deleting an HTML file in Code uses the same action.
  While hovering a page tab, hold Delete and press A to delete all HTML
  pages as one undoable action.
  Page-scroll arrows disappear when the strip reaches their direction's
  end. **Preview website** sits at the far right of the Project/Code
  toolbar and is hidden while Code is active.
- Hover over a page tab to reveal its pin icon beside the label; the tab
  widens only while the pin control is visible. Keyboard focus reveals it
  as well. Pinning keeps that page at the front of the tab strip. Pinned
  pages retain pin order; unpinned pages sort by
  most recent access or creation. Pin state and recency persist in the
  browser workspace.
- Delete or Backspace removes the selected Project element and all its
  children. Clicking an element or focusing it in the canvas selects it.
  Undo restores the deleted subtree. Text fields retain normal editing;
  clean preview, dialogs, and the Code tab do not trigger this shortcut.
- Ctrl+H hides the selected Project element; Ctrl+Alt+H unhides hidden
  elements on the current page. These changes share HTML/CSS history and
  are listed with other shortcuts in [Shortcuts.MD](Shortcuts.MD).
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

## Documentation reference

The public reference starts at pages/documentation.html, with HTML and
CSS guides, examples, search, and individual entries. Tools and Contents
are independent native menus. Phones collapse both; tablets show a compact
contents column; desktops show separate Tools and Contents columns.
The shared module adds On this page navigation and the slash search shortcut.
Tables scroll within the article, including with JavaScript disabled.

Maintenance instructions are in [pages/README.md](pages/README.md) and
[src/features/documentation/README.md](src/features/documentation/README.md).
The tracked HTML is authoritative; historical private generators must be
followed by python tools/update-docs-shell.py and a reviewed diff.

[Licenses and attribution](pages/documentation/licenses.html) distinguishes
MDN prose, original documentation, examples, reference data, and standards.
Existing documentation licenses are preserved; no application-source
license is introduced. Historical code-sample provenance remains
individually unverified. The ignored upstream mirror remains local-only.

### 2026-12-10 — codex-03 documentation review

- Reworked the shared responsive layout and separated Tools and Contents
  into native disclosures. Added learning entry points, in-page navigation,
  static table scroll regions, and print styling.
- Replaced repeated sidebar scripts with one typed module. Removed duplicate
  JavaScript after the closing HTML tags in two guides.
- Added public license guidance, corrected the blanket W3C license claim,
  and retained per-article source and modification notices.
- Added a structural checker and a legacy-shell migration tool.
- Validation: 1,267 pages and 1,772 search targets checked with no broken
  local links or fragments. Chrome exercised eight representative pages at
  320, 390, 768, 1024, and 1440 pixels with no horizontal page overflow.
  Independent menus, Escape, search shortcut, search navigation, and native
  no-script menus passed. Typecheck and production build passed. Physical
  iPad/Safari and screen-reader testing are not covered by these checks.

## Project map

| Path | Purpose |
| --- | --- |
| [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) | Build and publish dist/ to GitHub Pages. |
| [pages/learn.html](pages/learn.html) | Navbar-only Learn page. |
| [pages/documentation.html](pages/documentation.html) | Documentation overview and entry point. |
| [pages/documentation/](pages/documentation/) | Element pages plus the reference tables (attributes, categories, input types, obsolete). |
| [index.html](index.html) | Semantic page structure and the two workspace panels. |
| [src/app/main.ts](src/app/main.ts) | Application module entry point. |
| [src/shared/types.ts](src/shared/types.ts) | Shared workspace, history, and control types. |
| [src/shared/dom.ts](src/shared/dom.ts) | Typed shell element lookup. |
| [package.json](package.json) | Development dependencies and commands. |
| [config/tsconfig.json](config/tsconfig.json) | Strict TypeScript checks; no compiler output. |
| [config/vite.config.ts](config/vite.config.ts) | Development/build configuration and exclusions. |
| `pnpm-lock.yaml` | Reproducible dependency versions. |
| `dist/` | Ignored build output to publish. |
| `README.md` | Tracked project map, usage guidance, and change history. |
| [src/styles/shell.css](src/styles/shell.css) | Theme, page shell, navigation, and base responsive layout. |
| [src/styles/editor.css](src/styles/editor.css) | Code editor, explorer, shared buttons/dialogs, and save feedback. |
| [src/styles/builder.css](src/styles/builder.css) | Project canvas and properties panel. |
| [src/styles/property-help.css](src/styles/property-help.css) | Property labels, info icons, and tooltips. |
| [src/app/tabs.ts](src/app/tabs.ts) | Accessible tab selection and keyboard navigation. |
| [src/features/builder/builder.ts](src/features/builder/builder.ts) | Shared HTML-file canvas, isolated HTML/CSS preview, element drag/drop, resizing, and properties. |
| [src/features/code-editor/editor.ts](src/features/code-editor/editor.ts) | File operations, editing, history, browser persistence, and editor preferences. |
| [src/features/builder/property-help.ts](src/features/builder/property-help.ts) | Property explanations, keyword options, and accessible information helpers. |
| [src/features/code-editor/export.ts](src/features/code-editor/export.ts) | Dependency-free ZIP generation and browser downloads. |
| [tools/serve.py](tools/serve.py) | Optional restricted preview of the compiled dist/ website. |
| [src/styles/README.md](src/styles/README.md) | Stylesheet ownership and cascade order. |
| [src/README.md](src/README.md) | Typed modules and dependency ownership. |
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
`.agents/codex-01/AGENTS-codex-01.md`; freebuff-01 instances read
`.agents/freebuff-01/AGENTS-freebuff-01.md`. These files are ignored by
Git; this README is the tracked project reference and remains available
in fresh clones.
The ignored .agents/codex-01/ and .agents/freebuff-01/ areas are
reserved for their agents' scratch work by convention; this does not
provide OS-enforced exclusive access. freebuff-01 may change only the
Documentation page until the user says otherwise.
Agent instructions are local-only; keep shared decisions in this README.

## Formatting

Follow PEP 8 for Python. Other source files use four-space indentation
and a 79-column code target where their syntax permits; wrap prose and
comments at 72 columns where practical. HTML keeps four-space nesting;
each closing tag, including its `>`, stays on the same line. Opening
tags may wrap attributes naturally. Preserve meaningful whitespace and
literal contents. Indivisible URLs, literals, and Markdown tables may
exceed width targets. Editor and formatter settings live in config/. Prettier commands from
the project root must pass `--config config/.prettierrc.json` plus both
`--ignore-path .gitignore` and `--ignore-path config/.prettierignore`.
EditorConfig discovers settings
only in the file's directory or an ancestor, so config/.editorconfig
does not automatically affect sibling project files. Prettier is a local
development dependency. `pnpm format` passes the explicit configuration
and ignore paths. Leave the upstream reference library unchanged.
## Configuration files

The editor and formatter files are grouped in [config/](config/).
Because EditorConfig searches upward from each edited file, its file in
config/ is not automatically applied to root `index.html` or files under `src/`. Prettier accepts the relocated files through explicit paths:

```powershell
pnpm format
```

## Source organization

- src/app/ owns startup and tabs; src/features/ groups builder and Code
  editor modules. src/shared/ holds common types and DOM helpers.
  src/styles/ contains CSS. Styles load in
  shell/editor/builder/property-help order; preserve their cascade.
- index.html loads src/app/main.ts as one module. It imports tabs.ts and
  builder.ts; the builder imports the editor and property helpers.
  editor.ts imports the ZIP exporter. These dependencies replace the
  old window globals and ordered script tags.
- editor.ts exports codeWorkspace and owns persistence. The builder
  uses guarded updates through that API. src/shared/types.ts holds shared data
  types; src/shared/dom.ts maps fixed shell IDs to their DOM control types.
  Preserve the web-scratch.editor.v1 storage shape and preview sandbox.
- Use strict TypeScript without unchecked JavaScript or suppression
  directives. Keep imports at the top, four-space indentation, and
  comments for non-obvious behavior. Keep UI and workspace ownership
  separate as preparation for a potential React migration.
- Store local screenshots and scratch output in
  .agents/codex-01/artifacts/. Generated user page styles still use
  styles/<page>-style.css inside the browser workspace; user-created
  JavaScript files remain ordinary text and are not executed.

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

### 2026-12-10 — Spacing, color, and border property controls

- Kept margin and padding values inline while replacing side initials with
  full labels. Unit selectors became readable suffixes, with px as the
  default and typed CSS lengths still accepted.
- Added native color pickers beside editable CSS color fields for text and
  border color. Split the common border control into width and color; a
  positive width uses a solid style when the selected element has no visible
  border style.
- Replaced the delayed fade-and-scale help icon motion with a quick opacity
  transition and disabled motion when the user requests reduced motion.
- Checks: `pnpm typecheck`, `pnpm build`, and `git diff --check` passed.
  At 1280px the four full side labels and all new controls fit inside the
  inspector; a 303px view also keeps each side inline. In an isolated origin,
  typing `1rem` kept the unit, and manually setting border width/color updated
  the controls. The native picker opened, but choosing a color through its
  popup and keyboard/touch behavior were not verified. Prettier is unavailable
  in the workspace; the build reports two existing HTML parse warnings in
  documentation inline scripts containing `<` comparisons.

### 2026-12-10 — Property panel grouping and compact color controls

- Moved native color pickers into the beginning of the editable color field
  and styled each swatch as a compact rounded square. Added the same picker to
  background color. Added examples as placeholders to blank common fields.
- Grouped common style fields into Layout, Typography, Color, and Border
  sections alongside the existing Margin and Padding sections. Font size and
  border radius now accept pixel values only, shown with a fixed `px` suffix;
  existing non-pixel values remain visible until edited.
- Checks: `pnpm typecheck`, `pnpm build`, and `git diff --check` passed.
  The build still reports the two existing `<` comparison parse warnings in
  mirrored documentation scripts. Color picker selection and the visual
  layout were not verified in a browser.

### 2026-12-10 — Custom CSS color picker

- Replaced the operating-system color popup with an in-page picker: a square
  saturation/brightness surface, hue and opacity sliders, a square selection
  marker, and a Done control. The compact rounded-square swatch opens it;
  manual CSS color entry remains available. Picker changes preview while
  dragging and save on release/slider change.
- Checks: `pnpm typecheck`, `pnpm build`, and `git diff --check` passed.
  Browser interaction, touch behavior, and visual positioning have not been
  verified. The build output continues to contain two upstream documentation
  HTML parse warnings caused by literal `<` comparisons in scripts.

### 2026-12-10 — Expanded color chooser and overlay positioning

- Added HEX, RGB, and HSL value modes with editable channels, ten preset
  swatches, alpha-aware display, and a native-style hue/opacity track. Color
  changes update the field and swatch as the picker is used; **Done** saves
  the selected value. The popup is placed above or below the swatch in a
  fixed overlay so the scrollable properties drawer does not clip it.
- Checks: `pnpm typecheck`, `pnpm build`, and `git diff --check` passed.
  Browser inspection verified the popup fits at the tested narrow viewport,
  RGB mode updates the value, Done saves it, and the test color was restored.
  Touch interaction and viewport sizes beyond the tested browser were not
  verified. The build retains two upstream documentation HTML parse warnings.

### 2026-12-10 — Live Project property editing

- Text entered in the Project inspector now saves directly to the selected
  HTML element and refreshes the preview and Code workspace after a short
  pause. Invalid or unfinished additional-attribute JSON no longer blocks
  unrelated edits or removes existing custom attributes.
- Checks: `pnpm typecheck`, `pnpm build`, and `git diff --check` passed.

### 2026-12-09 — Three-column Documentation layout and attribution fixes

- Split the sidebar into a narrow Tools rail (HTML, CSS) and a Contents
  column. Wide screens use three columns: 96px Tools, 240px Contents, then
  the article. Below 900px the rail becomes one horizontal row above
  Contents, so both menus stay reachable by keyboard and touch. The layered
  Contents navigation is unchanged.
- The CSS All properties index now renders each category as a native
  `<details>` with a plain summary heading. The marker is removed with CSS,
  the heading is still clickable and keyboard-operable, and each category
  opens with a short description of what it covers.
- “More in …” property links no longer look like chips: the code background
  and blue are removed, and the accent appears only on focus or hover.
- Attribution is per entry. Each CSS page and each HTML element, global
  attribute, input type, or content category page links the exact MDN article, names Mozilla Contributors, cites CC BY-SA 2.5 (the
  snapshot's prose licence, not 4.0), and says how the text changed. Examples
  are labelled as written for this reference or adapted from MDN. Reused
  samples are described as CC0 after 20 August 2010 and MIT before that, with
  a note that the snapshot has no date, so individual samples are not
  verified. W3C specifications are described as separate documents under the
  W3C Software and Document License.
- The shared footer and both specifications pages now separate MDN prose,
  MDN code samples, W3C documents, and this site's CC BY-SA 4.0 content.
- Checks: Prettier, `tsc -p config/tsconfig.json`, and the Vite build pass.
  1266 pages, 163636 local links, and 37639 fragment targets resolve with 0
  broken; 1772 search entries and 1692 code blocks pass. In the preview the
  three columns measure 96/240/801px at 1280px with no horizontal overflow.
  At 390px the Tools rail is 86px tall and horizontal, the article starts at
  609px on the properties index and 465px on the `<a>` page; at 320px the page
  width is 305px. Category summaries toggle on click and have no marker.
  Keyboard Enter/Space could not be tested because the preview window does
  not hold OS focus. Some units link a broader MDN page (for example `deg`
  links `Values/length`) because the snapshot has no unit-specific article.

### 2026-12-09 — Resize properties drawer from any edge

- Removed the visible resize icon. Drag any drawer edge or corner to adjust
  its size; the pointer indicates the resize direction on hover.
- Kept the drawer inside the workspace and removed extra bottom padding that
  was reserved for the old resize control.
- Checks: `pnpm typecheck`, `pnpm build`, and `git diff --check` passed.

### 2026-12-09 — Hide horizontal drawer scrollbar

- The properties drawer now scrolls vertically and clips horizontal overflow,
  keeping its resize width controls as the only way to change panel width.
- Checks: `pnpm typecheck`, `pnpm build`, and `git diff --check` passed.

### 2026-12-09 — Stabilize properties drawer resizing

- Kept the drawer's initial vertical position fixed while resizing and
  anchored top-edge resizing to that position.
- Pointer capture, pointer-ID filtering, and animation-frame updates stop
  resize work cleanly on release or cancellation and reduce layout churn.
- Checks: `pnpm typecheck`, `pnpm build`, and `git diff --check` passed.

### 2026-12-09 — Reduce properties spacing

- Reduced grid gaps and label margins between property controls. The hidden
  help icon no longer occupies a 26px-tall row, keeping labels close to their
  fields while the icon stays aligned at the right.
- Renamed “Text (leaf elements)” to “Text”.
- Checks: `pnpm typecheck`, `pnpm build`, and `git diff --check` passed.

### 2026-12-09 — Simplify the properties drawer

- Kept class, identity/accessibility basics, common layout and text styles,
  link/text values, and dimensions in the main view.
- Moved the remaining HTML attributes, CSS properties, and custom declarations
  under an “Advanced Properties” disclosure. Its open state survives edits.
- Checks: `pnpm typecheck`, `pnpm build`, and `git diff --check` passed.

### 2026-12-09 — Delayed property help icons

- Property information icons now sit at the right edge of their labels and
  appear after a 200 ms hover delay. Keyboard focus reveals them immediately.
- The help tooltip opens from the info button, not from hovering the label.
- Checks: `pnpm typecheck`, `pnpm build`, and `git diff --check` passed.

### 2026-12-09 — Layered Documentation sidebar with a Tools menu

- Replaced the Languages group with a Tools group that lists HTML and CSS.
  A `tools` array in the generator renders it, so a new tool is one array
  entry plus one contents builder, not new markup. The active tool keeps
  `aria-current="true"` and the visually hidden "(current tool)" note.
- Reworked Contents into nested disclosures. HTML is Elements (categories,
  then element links), Reference (global attributes, input types, content
  categories, obsolete elements), Topics, then Examples and Specifications.
  CSS is Overview, Properties, Selectors, At-rules, Functions, Values and
  data types, Units, Core concepts, Examples, and Specifications. Properties,
  Selectors, and Functions are sections whose groups open on demand.
- Entry pages list links only for the group that holds the current page; the
  other groups link to their section of the grouped index. Index pages let
  every group expand, so the full list is one tap away without putting 673
  property links on every page.
- The current page keeps `aria-current="page"` (or `aria-current="true"` for
  a section leaf such as an at-rule). Its disclosures open, and the sidebar is
  scrolled so the group heading and the current link are both visible. Below
  900px every disclosure starts closed so the menu stays short; the sections
  are one tap away and work without the script.
- Removed the decorative counts from the CSS index headings and leads, and
  replaced the overview inventory-count sentence with plain prose. The first
  rule now says five declarations, and the overview title is "Overview — CSS
  reference" instead of repeating the name.
- Updated the stylesheet comment that still called the page an HTML reference.
  The renamed menu styles use `.docs-tools`; the old `.docs-lang*` rules and
  `.docs-count` rule are gone.
- Checks: Prettier, `tsc -p config/tsconfig.json`, and the Vite build passed.
  1266 pages, 163606 local links, and 37639 fragment targets resolved with 0
  broken; 1772 search entries with no bad targets; 1692 code blocks with none
  starting indented. In the preview, Tools marks CSS, the property page opens
  its color group and shows both the group name and the current link, and the
  HTML `<a>` page marks its category and element. At 390px the sidebar is
  277px with the article at 619px and no horizontal overflow; at 320px the
  page width is 305px with code scrolling inside its blocks; the HTML `<a>`
  page starts its article at 475px. Enter toggles a focused group, and focus
  stays on the summary. Focus rings could not be seen because the preview
  window does not hold OS focus.

### 2026-12-09 — Overlay properties drawer for Project elements

- Made the right-side properties drawer narrower, more compact, and smaller
  in type and spacing. Its corner grip resizes it by pointer or arrow keys.
  Drag the dotted grip to the workspace's right edge to collapse it to a
  reopen tab. Selecting an element opens the drawer; its icon, close button,
  and Escape key control visibility.
- The drawer overlays the canvas without changing the preview iframe's
  size or page layout.
- Checks: `pnpm typecheck`, `pnpm build`, and `git diff --check` passed;
  the local server returned HTTP 200. Interactive browser layout was not
  visually exercised. Prettier was unavailable in the workspace, so its
  check could not run.

### 2026-12-08 — Documentation: CSS reference and shared language menu

- Added a CSS reference under `pages/documentation/css/`: an overview,
  673 property pages, 144 selectors, 19 at-rules, 107 functions, 39 data
  types, 30 units, 21 core-concept pages, 14 task examples, indexes, and
  a specifications page. The Documentation section now has 1266 pages.
- Added a Languages menu to every Documentation sidebar with HTML and
  CSS. The current language carries `aria-current="true"` and a
  visually hidden “current language” note; CSS section links mark the
  current index with `aria-current="page"` and a child page with
  `aria-current="true"`. The CSS Contents list is a native `<details>`
  that the existing mobile script collapses below 900px.
- Property pages show the mdn-data syntax, initial value, inheritance,
  applicability, animation type, computed value, percentages, media, and
  order, plus an example, related entries, module specification URLs,
  browser-compat-data support, and a source note. Selectors, at-rules,
  functions, data types, and units follow the same pattern. Fields the
  snapshot does not supply are labelled as missing rather than guessed.
- The at-rules index notes `@custom-media`, `@function`, and
  `@color-profile`, which the local MDN source documents but the pinned
  inventory does not include.
- Search now spans both languages. `search-index.json` grew from 725 to
  1772 entries (1047 CSS), results are labelled “CSS property”,
  “HTML element”, and so on, and `?q=` still selects a query.
- `config/vite.config.ts`: the mirror deny and watch patterns are now
  absolute paths. The relative `**/documentation/css/**` also matched
  the new `pages/documentation/css/` and made those pages return 403;
  URLs, build inputs, and other settings are unchanged.
- Checks: Prettier, `tsc -p config/tsconfig.json`, and the Vite build
  passed. A link check over 1266 pages found 0 broken of 53298 local
  links and 2453 fragment targets; 1772 search entries resolved with no
  bad targets or anchors; none of the 1692 code blocks starts with
  source indentation. In the
  preview, search returned a labelled CSS result for
  “grid-template-columns” and mixed HTML/CSS results for “color”. At
  390px the CSS sidebar collapses to 277px (article at 333px) with no
  horizontal overflow; the HTML element page improved from 1408px to
  598px after its sibling list became a collapsible group; at 320px the
  page does not overflow and tables and code fit. Keyboard focus,
  screen-reader output, and a JavaScript-disabled load were not
  exercised: the preview tab cannot hold OS keyboard focus.

### 2026-12-08 — Clarify axis-resize icons

- Use a right arrow for width and a down arrow for height; handle
  geometry and behavior are unchanged.
- Checks: `pnpm typecheck` and `pnpm build` passed.

### 2026-12-08 — Align axis handles to canvas borders

- Placed the width and height grips just outside their respective edges,
  with a slight downward/rightward offset instead of centering them over
  the border.
- Checks: `pnpm typecheck` and `pnpm build` passed.

### 2026-12-08 — Keep resize grips usable at small dimensions

- Pointer resizing now keeps a 24px minimum width and height so the grips
  remain accessible. When the parent has less space, its boundary takes
  priority and the minimum is reduced to fit.
- Checks: `pnpm typecheck`, `pnpm build`, and `git diff --check` passed.

### 2026-12-08 — Compact resize handles with axis controls

- Reduced the canvas corner resize grip from 20px to 14px and added
  compact horizontal-only and vertical-only grips on the selected
  element's right and bottom edges. All handles keep the existing parent
  boundary limits.
- Checks: `pnpm typecheck` and `pnpm build` passed.

### 2026-12-08 — Complete the suggested page filename with Tab

- In the new HTML page dialog, Tab fills an empty filename field with its
  `index.html` placeholder and selects the text. Other fields and filled
  filenames keep normal Tab navigation.
- Checks: `pnpm typecheck` and `pnpm build` passed.

### 2026-12-08 — Keep page deletion synchronized across Project and Code

- Project and Code now share one page-deletion path. Deleting an HTML
  page also removes its generated stylesheet when it is not referenced by
  another page; the grouped action is undoable and redoable from either
  view. Deleting an HTML file in Code uses this same path.
- Checks: `pnpm typecheck`, `pnpm build`, and `git diff --check` passed.
  Live browser interaction was not verified because the available
  Playwright runtime has no installed Chromium executable.

### 2026-12-08 — Use a filename placeholder for new pages

- New HTML page dialogs now leave the filename field empty and show
  `index.html` as a placeholder, so the user can enter the desired page
  name directly.
- Checks: `pnpm typecheck` and `pnpm build` passed.

### 2026-12-08 — Remove the Create index.html option

- Removed the Project view's dedicated **Create index.html** button and
  its now-unused workspace action. The empty state directs users to
  **+ New page** or Code import.
- Checks: `pnpm typecheck` and `pnpm build` passed; a source search
  found no remaining UI or workspace action references.

### 2026-12-08 — Documentation: search index split, compact lookup, lean sources page

- Moved the search index out of `search.html` into `search-index.json`,
  referenced by a preload link that Vite emits as a hashed asset (the
  built page points at `../../assets/search-index-*.json`). The page fell
  from 168 KB to 20 KB, the index is fetched once and cached, and the
  page shows a loading status plus a failure message. No Vite config
  change was needed.
- Made the overview A–Z lookup six columns on desktop, four at 900px and
  below, and three on phones, and removed the decorative copyright year
  from the page-skeleton example. Technical digits (element names,
  attribute values, measurements, standards versions) were left alone.
- On screens 900px wide and narrower the sidebar now starts with its
  Elements and Topics groups collapsed, so the article begins at 472px
  instead of 692px; widening the viewport restores the element list. The
  groups are native `<details>` and still work without the script.
- Replaced the Specifications page's local-mirror paths and “How these
  pages are built” section with reader-facing status, compatibility, and
  licensing sections. The maintenance detail moved to `.agents/AGENTS.md`.
- Checks: Prettier, `tsc -p config/tsconfig.json`, and the Vite build
  passed; the link checker found 0 broken of 15707 local links. The
  scratch validator resolved all 725 search entries and anchors and found
  no code block starting with source indentation (246 blocks). In the dev
  preview, search returned 6 results for “srcset” from the fetched index,
  the mobile sidebar measured 416px tall, and the built page referenced
  the emitted JSON asset. Keyboard focus, screen-reader output, and the
  1280px rendered layout were not verified.

### 2026-12-08 — Documentation: task examples, element lookup, review follow-up

- Expanded `pages/documentation/examples.html` from five patterns to 13,
  grouped by task: page structure (complete page, navigation, breadcrumb,
  article byline), links (table of contents, email and telephone), images
  and media (responsive image, captioned video), tables, forms and
  validation (labelled contact form, field with hint and range), and
  interactive elements (disclosure list, confirmation dialog). The
  in-page contents lists the groups, and every snippet keeps its
  explanation, attribute notes, and element links.
- Added an alphabetical element lookup to the overview: all 116 elements
  in three to four compact columns, next to a two-pattern examples
  excerpt and a short Topics list that links the full index. The
  categorised element index and the attribute index are linked from the
  lookup note.
- Element pages now name the topic that explains them, so the Topics
  pages are reachable from the entries they support rather than only from
  the secondary list.
- Labelled illustrative paths on the examples page and in the link
  examples, and kept the existing note that a form's `action` does not
  create server-side handling.
- Checks: generator emitted 116 element pages, 20 topics, 40 global
  attributes, 22 input types, 15 categories, and 13 examples; Prettier,
  `tsc -p config/tsconfig.json`, and the Vite production build passed.
  The link checker found 0 broken of 15706 local links; a new scratch
  check resolved all 725 search-index targets and anchors and confirmed
  that none of the 246 code blocks starts with source indentation. At
  390px the element lookup renders in three columns and at 320px there is
  no horizontal overflow while code blocks scroll inside their own box.
  The Topics disclosure toggles and caps its list at 220px when open.
  Keyboard focus rings could not be exercised because the preview tab
  does not hold OS keyboard focus; the stylesheet rules were checked but
  not seen rendered.

### 2026-12-08 — Documentation: reference-first structure and examples

- Removed the promotional entry cards, the guide-card catalog, read-time
  and section-count labels, and the rustdoc “crate” wording. The overview
  now opens with a compact contents index, then a minimal complete
  document, the element categories, a secondary Topics list, and a short
  note separating normative, explanatory, status, and support-dependent
  statements.
- Retitled guides as Topics in the sidebar, breadcrumbs, headings,
  pagination, search kinds, and page titles. The guide bodies are
  unchanged and remain reachable from the sidebar, the overview, and
  search.
- Added `pages/documentation/examples.html` with five complete task
  patterns (page skeleton, site navigation, data table, responsive image,
  labelled form) and focused per-element examples for 18 elements,
  including local, external, fragment, new-tab, and download links, a
  labelled form with validation, and a complete table.
- Replaced the ASCII document tree and element-anatomy diagrams in the
  Document structure topic with real markup samples.
- Element pages now end with a source-and-status line naming the
  standard, the MDN-adapted synopsis, and where support is checked. The
  sidebar leads with Elements and Reference, keeps Topics last and
  collapsible, and makes the element categories a native disclosure so
  they can be collapsed on narrow screens.
- Checks: the generator emitted 116 element pages, 20 topics, 40 global
  attributes, 22 input types, 15 categories, and 5 examples; Prettier,
  `tsc -p config/tsconfig.json`, the Vite production build, and the link
  checker (223 pages, 15471 local links, 0 broken) passed. At 390px the
  overview has no horizontal overflow and its article starts at 692px;
  the contents index, Topics list, and an example page were inspected in
  the preview. The 1280px layout was checked structurally only, because
  the preview panel crops captures to its own width; keyboard focus and
  scripting-off rendering were not exercised.

### 2026-12-08 — Documentation review: navigation, search fallback, focus

- Removed `aria-current="true"` from the element sidebar's category links.
  The owning category now gets a visual `docs-toc-current-category` cue and
  a visually hidden “(current category)” note, while `aria-current="page"`
  is reserved for the element page itself.
- Made the 20-link guide list a native `<details>` group: collapsed by
  default, open on guide pages so the current guide stays marked, and
  scroll-capped at narrow widths so it cannot push the article a full
  screen down.
- Added a no-JavaScript path: the sidebar search is labelled as needing
  JavaScript and shows `<noscript>` links to the element and reference
  indexes, and the search page's `<noscript>` block now links every index.
- Added a three-card entry area to the overview (learn, look up, search)
  above the catalogs, and retitled the page from “HTML reference | Project
  workspace” to “HTML reference”. Counts in the sidebar, overview, and
  indexes stay generated from the content inventory.
- Added explicit `:focus-visible` outlines for sidebar links, cards,
  tables, pagers, search results, hero cards, and `<summary>`, plus a
  stronger current-page treatment.
- Checks: Prettier wrote 222 pages and the stylesheet with no parse
  errors, `tsc -p config/tsconfig.json` and the Vite production build
  passed, and the link checker found 0 broken local links. In the preview,
  the overview renders three hero cards (stacked at 390px), the element
  page shows no `aria-current="true"`, the current category is styled, and
  no horizontal overflow appears at 375px. Focus rings and JavaScript-off
  rendering were not exercised in the browser.

### 2026-12-08 — HTML guides and per-item reference pages

- Split the documentation by subject as well as by element. Added a
  20-page guide series in `pages/documentation/guides/`, grouped into
  Foundations, Content, Interaction, and Delivery: getting started,
  document structure, attributes, metadata, text content, links, images
  and media, tables, forms, semantic structure, accessibility, interactive
  elements, scripting, web components, SVG and MathML, parsing and errors,
  performance, security and privacy, structured data, and standards.
- Split the reference tables into one page per item. The 40 global
  attributes, 22 input types, and 15 content categories now each have a
  page under `global-attributes/`, `input-types/`, or
  `content-categories/`, with syntax, values, examples, usage notes, and
  the elements they apply to. The index pages link to those pages instead
  of repeating everything in one table; obsolete elements stay a single
  table because their entries are replacements, not subjects.
- Rebuilt the shared sidebar into three sections — Guides, Elements, and
  Reference — and made the guides index a card grid by group, with section
  counts and reading times. Guide pages carry an in-page contents box,
  anchored sections, and previous/next guide paging.
- Reworked the overview: a “Start here” reading order, guide groups, the
  expanded reference list, and a shorter syntax section that links to the
  structure and parsing guides. The category cards are unchanged.
- Search now indexes 712 entries — 20 guides, 140 guide sections, 116
  elements, 359 element attributes, 40 global attributes, 22 input types,
  and 15 content categories — and every result links to its page or
  anchor.
- Checks: Prettier wrote all 222 documentation files with no parse errors,
  `tsc -p config/tsconfig.json` and the Vite production build passed, and
  the link checker found 0 broken of 14475 local links across 222 pages.
  The dev server returned 200 for the overview, guides index, a guide, an
  attribute page, a category page, an input type page, and search. Search
  was exercised in the browser (`viewport` → 8 results, first a guide
  section). Layouts at other widths were not reviewed.

### 2026-12-08 - Project visibility shortcuts and shortcut reference

- Added Ctrl+H to hide the selected element and Ctrl+Alt+H to unhide
  hidden elements on the current page. Visibility is saved in HTML and
  linked CSS and participates in the existing guarded undo history.
- Added root Shortcuts.MD covering Project, Code, and workspace navigation.
- Validation pending.

### 2026-12-07 — Full attribute coverage, richer category index, search

- Mined the local `documentation/` mirror for each element's complete
  attribute list and its technical summary (content categories, permitted
  content, tag omission, ARIA role, permitted parents, DOM interface).
  Element pages now document 359 attributes with per-attribute anchors
  instead of a handful of key ones, and every page carries the technical
  summary table.
- Element type and global attribute descriptions were replaced with
  adapted MDN text from the mirror, so the global attribute table grew to
  40 entries and the input type table and obsolete table gained detail.
- The overview's category cards now list their member elements as links
  (eight shown, then a “+N more” link) with the element count.
- Added `pages/documentation/search.html`: a client-side search over 552
  entries (elements, attributes, global attributes, input types, content
  categories), with anchored result links, and a search box in the sidebar
  of every documentation page.
- Checks: Prettier, `tsc -p config/tsconfig.json`, and the production build
  passed; 0 broken of 6612 local links; search verified in the browser for
  `srcset` (4 results, anchored links) and the technical summary and
  attributes confirmed on the `<a>` page.

### 2026-12-07 — Multi-page HTML reference

- Split the single Documentation page into a section: an overview, an
  element index, 116 element pages (h1–h6 have their own pages), and
  reference pages for the 29 global attributes, 15 content categories,
  22 input types, the obsolete elements, and the specifications. Every
  entry links to a local page; no description links out to MDN.
- Each element page has a signature, an attribute table, an example, its
  content model and tag omission, notes where they matter, related
  elements, and previous/next pagination. The shared sidebar lists the
  element categories and the open category's pages.
- Pages are generated from content modules kept in the ignored
  `.agents/freebuff-01/` work area; the committed HTML is the source of
  truth and can be edited directly. `config/vite.config.ts` now
  enumerates every documentation page as a build entry, and its dev
  server deny/watch lists target the root `documentation/` mirror only
  instead of any folder with that name.
- Every documentation page now ends with the attribution footer: content
  adapted from MDN Web Docs by Mozilla Contributors under CC BY-SA 4.0,
  and the documentation content published under Creative Commons
  Attribution-ShareAlike 4.0 International (both linked).
- Checks: Prettier (configured profile) on every page and the stylesheet,
  `tsc -p config/tsconfig.json`, and the production build passed; a link
  check over 123 pages found 0 broken of 6528 local links; the dev server
  returned 200 for the overview, an element page, and a reference page.

### 2026-12-07 — Full HTML reference on the Documentation page

- Replaced the empty Documentation shell with a complete HTML reference:
  all 111 current elements in eleven categories, the global attributes,
  the content categories, 22 input types, and the obsolete elements,
  each with a one-line description and its key attributes. Added syntax
  and nesting guidance plus the paths of the local documentation
  library and the normative specification.
- Layout follows rustdoc's standard-library index: a sticky contents
  rail with a filter box and a `/` shortcut, category chips, and item
  tables with kind badges (void, new, deprecated, obsolete). It reuses
  the Main Page tokens (line, muted, accent, mono stack, small radii)
  and leaves the shared navbar markup untouched.
- Added `src/styles/documentation.css` and a page-local filter script.
  Rows stay in the DOM when filtered, and hiding uses the existing
  `[hidden]` rule, so the markup is still complete without scripting.
- Widened the article so the prose and item tables fill a normal desktop
  window instead of leaving large side margins: the shell grows from
  1180px to 1500px, the contents rail to 280px, prose to 100ch (90ch
  for the lead), and table/code text one step larger with roomier rows.
- Checks: `tsc -p config/tsconfig.json` and the Vite production build
  passed, both files were formatted with the configured Prettier, and
  the served page returned 200 with 206 index rows. Node and pnpm are
  absent from the tool shell, so `bun` ran the project binaries.
  Layout was not visually reviewed at other widths and the filter was
  not exercised beyond loading the page.

### 2026-12-07 - Delete selected Project elements with the keyboard

- Added Delete/Backspace support in Project and its canvas, sharing the
  Remove element action and guarded undo history. Focused canvas elements
  become selected. Repeated key events and modified shortcuts are ignored.
- Repaired an existing malformed navbar opening tag and stray link text
  in index.html discovered during the build.
- Isolated Chrome checks passed for nested deletion, undo restoration,
  focused-link deletion, and text-field/Code/preview exclusions. Production
  build and strict type checking passed. No cross-browser checks performed.

### 2026-12-07 - Keep HTML closing tags on one line

- Joined every split closing tag in root index.html so `</tag>` is kept
  together. Updated the formatting rule here and in the local agent
  instructions.
- Checked the document for remaining line breaks inside closing tags
  and reviewed the diff. No application behavior changed.

### 2026-12-07 — Build and deploy GitHub Pages

- Added an Actions workflow to publish compiled `dist/` instead of raw
  TypeScript source. Kept relative asset paths for repository hosting.
- `pnpm build` passed strict type checking and production compilation.
  Isolated Chrome tests passed against a static `/scratch-for-web/`
  mount: builder/editor sync, persistence, properties, history, imports
  of legacy state, exports, private paths, and all navbar destinations.
- Switched Pages from branch source to GitHub Actions and deployed.
  The live site passed the same isolated Chrome workspace and navbar
  checks, without JavaScript errors. User browser data was untouched.

### 2026-12-07 — freebuff-01 work area

- Added the ignored `.agents/freebuff-01/` area with its
  `AGENTS-freebuff-01.md` continuity notes and documented both reserved
  agent areas in `.gitignore`, along with the local `.freebuff/`
  project marker and the `cloud_attachments/` chat-attachment folder
  (absent here so far). freebuff-01's scope is the Documentation page
  only until the user says otherwise; no application file changed.
- Validation: the tracked edits passed `git diff --check`. No build or
  browser check was run because no application code was edited.

### 2026-12-07 � Empty secondary pages and Project shortcuts

- Removed all secondary page content, skip links, and footer elements;
  Learn and Documentation contain only the navbar. Added a dedicated
  body layout to keep the header sized correctly on otherwise empty pages.
- Added Project Ctrl/Cmd+Z undo, Ctrl+Y redo, and Ctrl/Cmd+Shift+Z redo
  in the shell and preview iframe, reusing guarded paired HTML/CSS history.
  Native text-field undo, dialogs, clean preview, and Code shortcuts
  remain separate. No buttons were added.
- Main Page investigation: controls work at the existing Vite address
  http://127.0.0.1:5173/ and /index.html. Direct file opening reproduces
  all controls failing because the browser blocks the TypeScript module.
  Requested the user's launch method to confirm their reported cause;
  no separate server-side control failure has been reproduced.
- Validation: strict typecheck/build passed. Isolated Chrome passed
  two-way sync, properties/help, preview, paired history, new pages,
  persistence/legacy data, resizing/parent clamp, explorer moves/link
  rewrite, imports/exports, file and folder rename/delete, file recovery,
  settings/indentation, clear/cancel, and keyboard tab navigation.
  New shortcuts passed with shell/iframe focus, native-field exclusions,
  and Code history independence. Navbar-only DOM confirmed. Whitespace
  check passed. Tests used disposable contexts; user data was untouched.
- No cross-browser/touch matrix. The user's specific failing launch
  remains unconfirmed; source HTML must run through Vite. No commit/push.

### 2026-12-07 � Separate HTML pages

- Kept index.html at the root and added pages/learn.html and
  pages/documentation.html. Both have the shared navbar, a heading,
  and an HTML placeholder comment for future content.
- Replaced hash section switching with relative page links and removed
  app/navigation.ts. Added explicit Vite HTML build entries, pages/ to
  formatting, and built HTML page access to the Python preview server.
- Validation: strict typecheck/build and git whitespace checks passed.
  Built links/assets resolve and both source placeholders are present.
  Python preview syntax checked. Isolated Chrome verified production
  navigation, direct page reload, active links, saved workspace return,
  and no page errors.
- Separate document visits may reset transient UI and undo history;
  browser-saved files/preferences remain available. Page content and
  deployment are still pending. Changes remain uncommitted.

### 2026-12-07 � Navbar sections

- Added Main Page, Learn, and Documentation links with a neutral active
  underline. Main Page retains the workspace; the other sections have
  headings only. Hash navigation supports Back/Forward and preserves
  the selected workspace tab without recreating editor content.
- Added app/navigation.ts, responsive navbar styles, and updated guides.
  Documentation does not expose the ignored local reference library.
- Validation: pnpm build with strict typecheck passed. Isolated Chrome
  checks passed for section switching, browser Back, retained Code tab,
  one active link, no browser errors, and navbar fit/no horizontal
  overflow at 280, 390, and 1280px. Git whitespace check passed.
- Learn/Documentation content is still to be added. No commit or push.

### 2026-12-07 — Source organized by feature

- Moved application source under src/: app/ for startup and tabs,
  features/builder/ and features/code-editor/ for their modules,
  shared/ for types and DOM helpers, and styles/ for CSS. Renamed
  app.ts to tabs.ts to describe its responsibility.
- Updated module imports, root index.html asset paths, TypeScript
  inclusion, formatter command, source guides, and local agent notes.
  Root package/lock files and existing .agents/ locations are retained.
- Validation: pnpm build (including strict typecheck) and git diff
  --check passed. Generated JS and CSS hashes match the prior build.
  Current README links and source imports resolve to existing files.
  No browser interaction checks were rerun for these path-only edits.
  Changes remain uncommitted.

### 2026-12-07 — Strict TypeScript modules and build tooling

- Migrated all five application scripts from js/ to ts/, with shared
  workspace/history types and typed DOM controls. Replaced window
  globals and script ordering with explicit module imports. Preserved
  the v1 browser storage shape and existing editor/builder behavior.
- Added locked pnpm development dependencies, strict TypeScript checks,
  Vite dev/build/preview, and local Prettier. Configuration stays in
  config/. Root index.html remains the source entry; publish dist/.
  The Python preview now serves built files. Direct source file opening
  no longer runs the app. React remains a future decision.
- Limited dependency scanning to index.html and excluded private
  references/agent files from development serving and watching.
  Unknown paths return 404; production output includes only app assets.
- Validation: pnpm install --frozen-lockfile, pnpm build (including
  strict typecheck), formatter checks, and git diff --check passed.
  Isolated Chrome checks passed against dev and production preview:
  two-way HTML/CSS sync, properties, preview, undo/redo, persistence,
  page/folder creation, legacy storage, and ZIP download. Additional
  dev checks passed for parent size limits, pointer resizing, explorer
  moves with link rewrites, and text import. ZIP CRCs and contents and
  blocked private paths were checked. Python preview syntax checked.
- No cross-browser/touch matrix or deployment was performed. User
  browser data was untouched; checks used disposable browser contexts.
  Changes are uncommitted.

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

### 2026-12-09 — Property defaults and spacing controls

- Property controls show values from the selected element's rendered CSS,
  with sensible CSS defaults when a rendered value is unavailable.
- Margin and padding expose compact top, right, bottom, and left rows;
  each side accepts a CSS value such as 12px, 1rem, or 5%. Length fields
  pair a numeric input with a unit selector; unchanged defaults are not
  written back as new overrides.
- Restored the delayed fade-and-scale motion on property help icons and
  removed the obsolete “CSS value, blank = auto” helper labels.
- Validation: `pnpm typecheck`, `pnpm build`, and `git diff --check`.
  The production build reported two pre-existing HTML parse warnings in
  documentation inline scripts containing `<` comparisons.
