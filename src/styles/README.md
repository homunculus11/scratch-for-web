# CSS source guide

These files style the website editor. `index.html` loads them in this
order; later rules intentionally override earlier rules:

1. `shell.css` — theme, navigation, workspace shell, and shared layout.
2. `editor.css` — file explorer, Code editor, dialogs, and save feedback.
3. `builder.css` — Project canvas, selection tools, and properties panel.
4. `property-help.css` — property labels, help icons, and tooltips.

Keep rules with their owning view when practical. Before changing shared
layout, check later files for overrides. Use four spaces and retain the
section comments that explain groups of rules.

Documentation pages load documentation.css after shell.css. It owns the
reading layout, Tools and Contents menus, table scroll regions, phone and
tablet breakpoints, and print styles, independently of the editor styles.
