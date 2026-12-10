"""Apply the shared documentation shell to legacy generated HTML, idempotently.

Run after any legacy private generator. Article content and attribution are
preserved. The tracked HTML files are the deployable source of truth.
"""

from pathlib import Path
import os
import re

ROOT = Path(__file__).resolve().parent.parent
PAGES = [ROOT / "pages/documentation.html"] + sorted(
    (ROOT / "pages/documentation").rglob("*.html")
)

for page in PAGES:
    html = page.read_text(encoding="utf-8")
    original = html

    def relative(path):
        return os.path.relpath(ROOT / path, page.parent).replace("\\", "/")

    for cls, label in [("docs-tool-rail", "Tools"),
                       ("docs-sidebar", "Contents")]:
        pattern = rf'<aside class="{cls}"[^>]*>(.*?)</aside>'

        def menu(match):
            content = match[1]
            if cls == "docs-tool-rail":
                content = re.sub(
                    r'<p class="docs-toc-title">Tools</p>', "", content
                )
                content = content.replace("</ul>", (
                    '<li><a href="' + relative("pages/documentation/search.html")
                    + '">Search</a></li><li><a href="'
                    + relative("pages/documentation/licenses.html")
                    + '">Licenses</a></li></ul>'
                ), 1)
            return (f'<details class="{cls}" open>\n'
                    f'<summary class="docs-menu-toggle">{label}</summary>\n'
                    f'<div class="docs-menu-panel">{content}</div></details>')

        html = re.sub(pattern, menu, html, flags=re.S)

    html = re.sub(
        r'<script>\s*// The sidebar uses native details.*?</script>',
        '<script type="module" src="'
        + relative("src/features/documentation/navigation.ts")
        + '"></script>', html, flags=re.S,
    )
    footer = f'''<p class="docs-footer-note">
        MDN adaptations: © Mozilla Contributors,
        <a href="https://creativecommons.org/licenses/by-sa/2.5/">CC BY-SA 2.5</a>.
        Original reference text and adapted pages:
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
        Source links and changes are identified in the articles.
        <a href="{relative('pages/documentation/licenses.html')}">Licenses and attribution</a>.
    </p>'''
    html = re.sub(r'<p class="docs-footer-note">.*?</p>', footer, html, flags=re.S)
    if 'class="docs-table-scroll"' not in html:
        html = re.sub(
            r'(<table\b.*?</table>)',
            '<div class="docs-table-scroll" tabindex="0" role="region" '
            'aria-label="Reference table, scroll horizontally for more columns">'
            r'\1</div>', html, flags=re.S,
        )
    # Two legacy guides contained a duplicate script tail after the document.
    html = html.split("</html>", 1)[0] + "</html>\n"
    # Follow the project's closing-tag convention without changing code samples.
    html = re.sub(r'</([a-z][a-z0-9]*)\s+>', r'</\1>', html)
    html = re.sub(r'(?m)^[ \t]+$', '', html)
    if html != original:
        page.write_text(html, encoding="utf-8")

print(f"Updated shared shell across {len(PAGES)} documentation pages.")
