"""Serve public website files without exposing local references."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1] / "dist"


class PublicFiles(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        path = unquote(urlsplit(self.path).path)
        target = (ROOT / path.lstrip("/")).resolve()
        allowed = (
            target == ROOT
            or target == ROOT / "index.html"
            or (
                target.parent == ROOT / "pages"
                and target.suffix == ".html"
            )
            or any(
                (ROOT / folder) in target.parents
                for folder in ("assets",)
            )
        )
        if not allowed or (target.is_dir() and target != ROOT):
            self.send_error(404)
            return None
        return super().send_head()


if __name__ == "__main__":
    if not (ROOT / "index.html").is_file():
        raise SystemExit("Run pnpm build before previewing dist/.")
    print("Website preview: http://127.0.0.1:5173 (Ctrl+C to stop)")
    try:
        ThreadingHTTPServer(("127.0.0.1", 5173), PublicFiles).serve_forever()
    except KeyboardInterrupt:
        pass
