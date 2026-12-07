# JavaScript source guide

Scripts are deferred in this order in `index.html`:

1. `app.js` — accessible Project/Code tab switching.
2. `export.js` — browser ZIP creation and downloads.
3. `editor.js` — files, folders, text editing, history, and browser
   storage. It creates `window.codeWorkspace`.
4. `property-help.js` — property explanations and fixed-choice lists.
5. `builder.js` — visual HTML/CSS editor; consumes the editor workspace
   API and property-help module.

Keep file operations and persistence in `editor.js`; the builder must
use guarded workspace updates instead of a separate saved page model.
Never execute user page scripts in the preview. Use four-space
indentation and comments for non-obvious behavior.
