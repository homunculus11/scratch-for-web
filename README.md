# Web project

This project has an initial website shell built with plain HTML, CSS, and JavaScript. It contains a navbar, a main workspace with Project and Code views, and a footer. Product features and target browsers have not been chosen yet.

The first completed step is a local HTML, CSS, JavaScript, and browser API documentation library for use during development.

## Run the website

Open [app/index.html](app/index.html) directly in a browser, or run this from the project root:

```powershell
python -m http.server 5173 --bind 127.0.0.1 --directory app
```

Then open `http://127.0.0.1:5173`. Stop the server with Ctrl+C. There are no dependencies or build steps. Only `app/` is served; the reference library stays outside the web root.

Project is the default view with a visual HTML builder. Code contains a working file list and text editor. Click the tabs or use Left/Right, Home, and End while a tab is focused. Switching views retains their DOM and only exposes the selected panel. The navbar contains only a disabled global settings icon, and the footer is blank.

## Visual website editor

- Project and Code edit the same workspace HTML files. Choose an `.html`/`.htm` file in Project's selector, or open it in Code. If root `index.html` is absent, **Create index.html** adds it without overwriting existing files. With no HTML file, the canvas stays empty.
- Code changes refresh Project; Project changes update that file's contents, history, and browser autosave. CSS in style tags/attributes and linked CSS files from the workspace is rendered. Generated HTML uses the Code indentation preference while preserving mixed inline text, preformatted text, CSS, and script content. Visual edits serialize the browser-parsed document, so malformed markup can be normalized.
- Add div/p/a using the palette. Select any rendered element from the outline or canvas. Edit leaf text and link destinations in Properties. Elements with nested markup preserve their children; edit mixed content in Code.
- Drag palette tags or existing elements onto the canvas or outline. Choose **Inside**, **Before**, or **After** for placement. Drop on Page root for top-level placement. Cyclic nesting is rejected. Dragging follows document flow, not absolute free positioning. Existing headings, images, spans, and other rendered elements can also be moved; only suitable containers accept children.
- Drag the selected element's corner handle to resize, or enter width/height in pixels. Dimensions are saved as inline CSS with border-box sizing; inline text elements become inline-block when sized. CSS layout constraints can still affect rendering. Move up/down and shared Undo/Redo provide additional controls.
- **Preview website** hides all element guides, tags, handles, outline, and properties. **Back to editing** restores them. Preview is isolated: scripts, event handlers, embedded frames, remote resource loading, form submission, and link navigation are disabled. External stylesheets/resources and CSS imports are not bundled; workspace stylesheet links are resolved relative to the HTML file.
- Export stays exclusively in Code through **Download** for the active file. Linked CSS files must be downloaded separately. No separate Project export or independent page storage is used. The former `web-scratch.builder.v1` data is left untouched but is not read or automatically migrated.
- Code's Clear workspace, deletion, and renaming are reflected in Project. The shared `web-scratch.editor.v1` remains the only active workspace source of truth. No backend or publishing is involved.

## Code editor

- Create folders with the **folder-plus icon** beside **+**. Select a folder to create inside it, or select **Project root** to create top-level folders. New Folder shows the selected parent as plain path text and asks only for a simple name; cancel and select another folder to change the destination. The newly created folder becomes selected for further nesting.
- Click folders to expand/collapse them. Right-click a folder, press Shift+F10 on it, or use its **⋯** button for New file, New folder, Rename folder, and Delete empty folder. Right-click unused space in the Files pane for actions on the currently selected folder; right-click Project root for root-level actions. Menus support Up/Down, Home/End, and Escape; the icon and ⋯ controls also work without a mouse.
- Folders, including empty folders, persist in browser storage. Existing files saved with directory paths are automatically grouped into folders while preserving their contents and IDs. Renaming/moving a folder updates the paths of its contents. Non-empty folders cannot be deleted through the folder menu; attempting it explains that contents must be moved or deleted first. Empty-folder removal has no undo.
- Create files with **+**, **Create file**, or a folder menu. Switch files from the tree. Use **Rename** and its folder picker to rename or move a file. Download or delete the active file using its toolbar. File deletion asks for confirmation; **Undo delete** restores the latest deletion until reload, unless its name conflicts with another file or folder.
- Use **Import** in the utility bar below the editor, then **Choose files** or **Choose folder**. Both import UTF-8 text files up to 1 MiB each into the selected destination. Folder imports preserve the chosen folder name and nested paths; empty folders are not supplied by the browser picker. Unsupported browsers retain file import. Duplicate names, invalid names, binary content, and larger files are skipped with a message. Imported line endings are normalized to LF. Downloads export the active file using the last part of its path.
- Type in the monospace editor with line numbers, cursor position, automatic indentation on Enter, Tab indentation, and Shift+Tab outdent. Press Escape then Tab to move keyboard focus out of the editor. Ctrl/Cmd+Z undoes; Ctrl/Cmd+Shift+Z or Ctrl+Y redoes. Undo history is per file, bounded to 100 states, and lasts until reload.
- The blue circular **sliders icon** opens editor settings for font size, indentation width, and line numbers. It is intentionally different from the navbar gear.
- **Clear workspace**, beside Import, asks for confirmation before removing all browser-workspace files, folders, and editing history. Editor preferences are kept. This cannot be undone; download anything needed first. Clearing also cancels pending imports.
- A circular spinner appears beside **Saving…** for at least one 700ms rotation and finishes on a rotation boundary before a green checkmark appears beside **Saved in this browser**. Writes are not delayed; errors replace the spinner immediately. Reduced-motion preferences are respected.
- Pencil icons on file/folder rows open Rename on hover or keyboard focus; touch devices always show them. The new-folder parent path has a subtle highlighted background. Destination and editor shortcut helper texts are removed from the interface; keyboard shortcuts remain supported.
- File contents and preferences autosave after a short delay in this browser's `localStorage`; Ctrl/Cmd+S saves immediately. They are not written to the project's filesystem or synchronized to a server. Use Download to export files you want to keep elsewhere.

Use the same browser and local server address to return to the saved workspace. Browser data clearing, private browsing, storage quotas, or a different origin can affect persistence. Prefer the local HTTP server over opening a `file:` URL when persistence matters. Save failures are shown in the status area; unreadable saved data is left untouched. A conflicting save in another tab pauses saving in this tab; download unsaved work and reload before continuing.

The editor is a lightweight text editor, not a compiler or full IDE: syntax highlighting, completion, code execution, and server storage are not implemented yet. Project provides an isolated HTML/CSS preview.

## Project map

| Path | Purpose |
| --- | --- |
| [app/index.html](app/index.html) | Semantic page structure and the two workspace panels. |
| [app/styles.css](app/styles.css) | Responsive shell and view layouts. |
| [app/app.js](app/app.js) | Accessible tab selection and keyboard navigation. |
| [app/builder.js](app/builder.js) | Shared HTML-file canvas, isolated HTML/CSS preview, element drag/drop, resizing, and properties. |
| [app/editor.js](app/editor.js) | File operations, editing, history, browser persistence, and editor preferences. |
| [AGENTS.md](AGENTS.md) | Working instructions, durable project context, and the latest development checkpoint. |
| [documentation/README.md](documentation/README.md) | Documentation sources, organization, usage, and coverage limits. |
| [documentation/index.html](documentation/index.html) | Searchable local document index. |
| `documentation/html/` | HTML standards and the MDN HTML source section. |
| `documentation/css/` | CSS standards, MDN CSS content, and the complete pinned CSSWG source repository. |
| `documentation/javascript/` | ECMAScript standards, MDN JavaScript content, and browser API references. |
| `documentation/shared/` | Supporting MDN references, compatibility data, and structured metadata. |
| `documentation/sources/` | Original archives, pinned revisions, file inventories, and download history. |
| `documentation/tools/` | Python scripts to download and verify the library. |

The downloaded `documentation/` library and generated `artifacts/` previews are local-only and excluded from Git. A fresh clone does not include it.

## Using the documentation

Open `documentation/index.html` in a browser, or search specific folders with `rg`. Read the matching source pages and consult compatibility data for the browsers the project eventually targets.

```powershell
rg -n -i "grid-template-columns" documentation/css/mdn
rg -n "Promise.all" documentation/javascript/mdn
rg -n -i "fetch" documentation/javascript/web-api/mdn
```

Documentation maintenance uses Python 3.12 or later, with no third-party Python packages:

```powershell
# Verify the existing local snapshot; no network required.
python documentation/tools/verify.py

# Retry downloads and rebuild indexes, reusing matching cached downloads.
python documentation/tools/sync.py

# Explicitly update to current upstream versions; requires internet access.
python documentation/tools/sync.py --refresh
```

Refreshing overwrites generated/downloaded files and can transfer substantial data. Run it when a documentation update is needed, rather than as a routine application check. Keep project notes outside the downloaded source trees.

The initial snapshot contains 401 standards/reference documents and 14,794 MDN pages, occupying approximately 758 MiB. These are snapshot counts; [manifest.json](documentation/manifest.json) and [verification.json](documentation/verification.json) record the actual inventory and latest verification result.

This is a source library, not a fully rendered offline website. Some assets and live examples require internet access; MDN macros remain in source form. Historical published CSS2/CSS22 editions are only partially mirrored because of rate limits, while the full current CSS2 draft and source are included. The published SVG2 file is a table of contents. See the documentation README for full coverage details.

## Keeping project history

After each logical project change, add a dated entry below describing what changed, why, how it was checked, and any unresolved limitations. Update the latest checkpoint in `AGENTS.md` in the same task, and revise its durable instructions when new decisions or lessons warrant it. One entry can cover a related batch of file edits; an entry does not require another entry merely to describe itself.

Keep this README's setup and project map current as application code is added. Record actual decisions and results, not assumptions or planned work presented as completed work.

## Change log

### 2026-12-05 — Shared HTML/CSS visual workspace

- Checked the uncommitted state against this chat's prior edits after the user clarified the rollback request. No distinct changes from another agent were identified; retained the existing work and artifact exclusion.
- Replaced separate builder storage with an editor workspace bridge. Added HTML file selection and optional index.html creation; visual edits share Code history/autosave, and Code edits refresh the canvas. Export remains in Code only.
- Added sandboxed HTML/CSS rendering, relative workspace stylesheet resolution, drag-and-drop for palette tags and existing elements, before/inside/after placement, corner resizing with inline CSS, and a guide-free preview mode. Generated structural indentation follows editor preferences without rewriting mixed inline content.
- Validation: JavaScript syntax and whitespace checks passed. Desktop browser checks covered both sync directions, styled code rendering, mixed markup retention, existing-element and palette dragging, resize values in Code, file selection, linked CSS, disabled scripts, preview toggling, undo/redo, reload persistence, and clear returning to the empty state. Temporary test files removed. Previews: artifacts/linked-builder.png and artifacts/linked-preview.png. Touch dragging, responsive layouts, CSS imports/remote assets, export delivery, and storage-failure simulation remain unverified or unsupported as described above. No commit or push.

### 2026-12-05 — Visual HTML starting point

- Replaced the empty Project canvas with an element palette, hierarchy outline, selectable canvas, and inspector for div/p/a. Added text/link editing, parent changes, sibling ordering, subtree removal, undo/redo, separate persistence, and standalone HTML export. No CSS design controls or Code synchronization yet.
- Ignored /artifacts/ and removed existing previews from Git's index while keeping local files. These index removals and all feature changes remain uncommitted as requested.
- Validation: builder/editor syntax and diff whitespace checks passed. Browser verified nesting, text/link editing, invalid link rejection, sibling reorder, parent changes, undo, subtree deletion/recovery, and persistence. Isolated model validation checked cycles, missing parents, duplicate IDs, permitted tags, and safe link protocols. Screenshot: artifacts/html-builder.png. Native export delivery, storage failures, and responsive/cross-browser behavior were not tested. Temporary page elements removed; preview server stopped.

### 2026-12-05 — Repository starting point

- Prepared the website, project notes, and previews for the requested starting-point commit. Excluded the downloaded documentation library from the Git snapshot while retaining local files.
- Preserved earlier local commits on a backup branch because they contain the reference library and an oversized archive; the empty remote receives a clean starting-point history.
- Validation: JavaScript syntax and diff whitespace checks passed. Checked the staged snapshot excludes documentation. Push status is reported separately after the remote operation.

### 2026-12-05 — Combined file and folder import

- Replaced Import files with one Import control offering Choose files and Choose folder. Captures the selected destination when opened; directory input preserves relative paths and the chosen root folder.
- Shared validation skips duplicates, file/directory conflicts, invalid paths, binary/non-UTF-8 files, and files over 1 MiB. Clear invalidates pending reads. Empty folders cannot be obtained from this picker; unsupported browsers retain file selection.
- Validation: JavaScript syntax passed. Isolated importer checks passed for nested structure, selected destination, contents/LF normalization, standalone files, duplicates, invalid paths, binary rejection, ancestor conflicts, and clear cancellation. Browser verified dialog choices, support detection, destination, and cancellation; native OS picker delivery was not automated. Saved artifacts/import-options.png; no user data modified; preview server stopped.

### 2026-12-05 — Remove blue explorer highlights

- Removed blue selection backgrounds and text from Project root, folders, and files shown in the supplied screenshot. Selected rows now use slightly heavier neutral text with a transparent background; rename hover uses neutral gray.
- Kept keyboard focus outlines, selection semantics, and hover rename controls. Reviewed the affected CSS rules; no JavaScript or storage changes. Browser visual verification was not run for this CSS-only adjustment.

### 2026-12-04 — Rename shortcuts and save feedback

- Removed the new-folder destination instruction and editor keyboard-help line, including the removed element's ARIA reference. Kept keyboard behavior and documented shortcuts.
- Gave the plain folder path a restrained background, border accent, and stronger text contrast. Added accessible pencil rename controls on file/folder rows, revealed on hover/focus and always visible on touch.
- Saving feedback now lasts at least one 700ms rotation and completes on a rotation boundary; actual writes still occur immediately. Added a green saved checkmark. New edits cancel pending success feedback; errors remain immediate.
- Validation: script syntax passed; isolated timer checks passed for minimum duration, rotation boundaries, immediate errors, and canceling stale success on new edits. Browser checks verified folder and file rename with content retention, removed helper texts, plain highlighted path, and saved checkmark state. Test data was cleared and preview server stopped. Preview: `artifacts/clearer-folder-path.png`. No storage-failure browser simulation or new cross-browser checks.

### 2026-12-04 — Workspace controls and folder deletion

- Fixed empty-area context menus to target the containing folder and captured the menu target for deletion. Prevented menu focus from scrolling, and made non-empty deletion show an explanation instead of silently disabling the action.
- Removed the Adding to indicator. New Folder now displays a plain parent path, with no disabled dropdown. File and rename/move pickers remain available.
- Moved Import files to a utility bar below the editor, beside a confirmed Clear workspace action. Clear removes files, folders, history, and deletion recovery while preserving preferences; pending imports cannot repopulate a cleared workspace. Storage conflict/unreadable-data protection remains active.
- Added a circular Saving animation with reduced-motion support.
- Validation: JavaScript syntax passed. Browser checks verified deletion through an empty area's mouse context menu after selecting root, non-empty deletion protection, plain path display, spinner start/stop, clear cancellation, confirmed clear and empty state after reload, and no horizontal overflow at 390px. Existing import/export delivery and storage-failure scenarios were not retested. Temporary test data was cleared and the preview server stopped.

### 2026-12-04 — Selected-folder creation destination

- Fixed the Files pane background menu resetting the destination to root. It now retains the selected folder; Project root has its own explicit right-click action.
- New Folder captures the selected destination when opened and displays it as a fixed parent, preventing accidental placement elsewhere. File and folder move dialogs retain their editable parent picker.
- Validation: `node --check app/editor.js` passed. Browser checks verified root creation, toolbar child creation, background-menu nested creation, explicit root context actions, and the enabled rename/move picker. Temporary test folders were removed and the preview server stopped. Saved `artifacts/selected-folder.png` showing the selected destination. Existing storage and editor limitations remain unchanged.

### 2026-12-04 — Interactive folder explorer

- Replaced the flat file list with nested, collapsible folders and folder icons. Added a folder-plus action, a selected destination indicator, and root selection.
- Added mouse right-click, keyboard Shift+F10, and touch-friendly ⋯ menus for creating files/subfolders, renaming or moving folders, and deleting empty folders. New/rename dialogs use a parent-folder picker instead of requiring directory strings.
- Extended the existing storage format with a `folders` array, including empty folders. Legacy file paths infer folders on load; file IDs and contents stay intact. Folder rename/move updates descendants and rejects name conflicts; non-empty deletion is disabled and guarded.
- Validation: JavaScript syntax checks passed. Browser checks covered nested creation, file creation/editing in a folder, right-click and keyboard menus, rename propagation, moving files, duplicate rejection, collapse/expand, empty-folder deletion, and reload persistence. The 390px viewport had no horizontal page overflow; desktop layout was also inspected. Initialization checks verified legacy path migration, content/ID preservation, nested empty-folder restoration, and invalid saved-folder handling.
- Removed temporary browser test files/folders after checking. Saved `artifacts/folder-tree.png` as a preview of the test layout. No deployment or new dependencies were added.

### 2026-12-04 — Working Code editor and editor settings

- Added file creation, switching, renaming, import/export, confirmed deletion, and recovery of the latest deleted file. Render file names as text and reject duplicate or invalid paths.
- Added a monospace editor with line numbers, auto-indent, indent/outdent, per-file undo/redo, cursor status, and local autosave. Preserved the blank Project canvas and existing navbar/footer layout.
- Added a distinct circular sliders icon for functional editor preferences; font size, indentation width, and line-number visibility persist with the workspace.
- Added storage validation, visible save-error states, and cross-tab overwrite protection. The workspace remains browser-local with no backend or code execution.
- Validation: JavaScript syntax checks passed. Browser checks covered creation, typing, auto-indent, Tab/undo, duplicate rejection, file switching, rename, delete/recovery, UTF-8 import, persisted contents/preferences after reload, and desktop/narrow layouts. Removed temporary test files and restored default preferences afterward. The in-app browser did not report a download event, so downloaded-file delivery was not verified. Quota and cross-tab failures were reviewed in code, not simulated in-browser.
- Saved an editor/settings preview in `artifacts/code-editor.png`; it shows temporary verification files, not preloaded application content.

### 2026-12-04 — Initial website hierarchy

- Added a navbar, main workspace, and blank footer. Added a settings gear placeholder in the otherwise empty navbar.
- Implemented Project/Code tab switching: one Project canvas and a separate Code view with Files and editor areas. Kept all content areas empty for later development.
- Chose dependency-free HTML/CSS/JavaScript under `app/` for this structural stage; added responsive layout, selected-tab semantics, focus styles, and keyboard navigation.
- Validation: `node --check app/app.js` passed; local HTTP requests returned 200 for the page and assets. Browser checks confirmed pointer activation, keyboard activation/navigation, and one visible panel at a time. The Code view had no horizontal overflow at the observed 319px viewport. Settings and editing are intentionally placeholders; no backend or deployment was added.

### 2026-12-04 — Project context and working instructions

- Created this root README and `AGENTS.md` to preserve project context across development sessions.
- Established a per-change history and checkpoint workflow, including recording validation and unresolved issues.
- Checked the existing directory layout and documentation manifest/verification report; checked local Markdown links in the new files. No application tests apply to these documentation-only changes.

### 2026-12-04 — Initial documentation library

- Created separate HTML, CSS, and JavaScript documentation folders, plus shared references and provenance records.
- Downloaded official standards, the full English MDN source tree, browser compatibility data, and CSSWG source files; added a searchable index and download/verification scripts.
- Verified 23,265 files successfully and confirmed extraction of all 16,338 English MDN source files in the pinned archive.
- Recorded historical W3C download gaps and offline-rendering limitations instead of treating the collection as an exhaustive mirror of every linked resource.
