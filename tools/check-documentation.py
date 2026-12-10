"""Check every documentation page, local link, fragment, and search target."""

from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
FILES = [ROOT / "pages/documentation.html"] + sorted(
    (ROOT / "pages/documentation").rglob("*.html")
)


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.links = []
        self.headings = 0
        self.menus = []
        self.code_depth = 0
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag in ("pre", "code"):
            self.code_depth += 1
        if values.get("id"):
            self.ids.append(values["id"])
        if tag == "h1":
            self.headings += 1
        if tag == "details":
            self.menus.extend(values.get("class", "").split())
        if not self.code_depth:
            for attr in ("href", "src"):
                if values.get(attr):
                    self.links.append(values[attr])

    def handle_endtag(self, tag):
        if tag in ("pre", "code"):
            self.code_depth = max(0, self.code_depth - 1)


pages = {p.resolve(): Page(p) for p in FILES}
errors = []
links = 0


def check_link(path, url):
    global links
    parsed = urlsplit(url)
    if parsed.scheme or parsed.netloc:
        return
    links += 1
    target = (path.parent / unquote(parsed.path)).resolve() if parsed.path else path
    if not target.exists():
        errors.append(f"{path.relative_to(ROOT)}: missing {url}")
    elif parsed.fragment and target in pages:
        if unquote(parsed.fragment) not in pages[target].ids:
            errors.append(f"{path.relative_to(ROOT)}: missing fragment {url}")


for path, page in pages.items():
    if page.headings != 1:
        errors.append(f"{path}: expected one h1, found {page.headings}")
    for menu in ("docs-tool-rail", "docs-sidebar"):
        if page.menus.count(menu) != 1:
            errors.append(f"{path}: missing independent {menu}")
    for anchor, count in Counter(page.ids).items():
        if count > 1:
            errors.append(f"{path}: duplicate id {anchor}")
    for link in page.links:
        check_link(path, link)

index = json.loads((ROOT / "pages/documentation/search-index.json").read_text(
    encoding="utf-8"
))
for entry in index:
    check_link(ROOT / "pages/documentation/search.html", entry["u"])

print(f"{len(pages)} pages, {links} local links including {len(index)} search targets")
print(f"{len(errors)} errors")
for error in errors[:50]:
    print(error)
raise SystemExit(bool(errors))
