# Keyboard shortcuts

Shortcuts apply while their matching workspace view is active. Text fields
keep their normal editing shortcuts. Dialogs do not trigger Project actions.

## Project

| Shortcut | Action |
| --- | --- |
| `Ctrl+Z` / `Cmd+Z` | Undo the last visual change. |
| `Ctrl+Y` / `Cmd+Shift+Z` | Redo the last visual change. |
| `Delete` / `Backspace` | Delete the selected element and its descendants. |
| `Ctrl+H` | Hide the selected element. |
| `Ctrl+Alt+H` | Unhide hidden elements on the current page. |
| `Left` / `Right` | Move between Project and Code tabs. |
| `Home` / `End` | Select the first or last workspace tab. |

Hide and unhide actions are saved with the page's HTML and stylesheet, so
they also participate in undo and redo. Project shortcuts do not run in
clean preview mode.

## Code

| Shortcut | Action |
| --- | --- |
| `Ctrl+Z` / `Cmd+Z` | Undo an editor change. |
| `Ctrl+Y` / `Cmd+Shift+Z` | Redo an editor change. |
| `Ctrl+S` / `Cmd+S` | Save the current editor contents. |
| `Tab` | Indent the selection or insert the configured spaces. |
| `Escape`, then `Tab` | Leave the editor instead of inserting indentation. |
| `Shift+F10` | Open the selected folder's actions. |
| `Up` / `Down`, `Home` / `End` | Navigate an open folder menu. |
| `Escape` | Close an open folder menu. |
