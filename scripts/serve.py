"""Local-only, allowlisted preview server for the NewsMotion static prototype."""
""" python scripts/serve.py --port 8765 """

import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
PUBLIC_ASSETS = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/favicon.ico": ("favicon.ico", "image/x-icon"),
    "/assets/images/link-preview.jpg": ("assets/images/link-preview.jpg", "image/jpeg"),
    "/assets/css/base.css": ("assets/css/base.css", "text/css; charset=utf-8"),
    "/assets/css/editorial.css": ("assets/css/editorial.css", "text/css; charset=utf-8"),
    "/assets/js/app.js": ("assets/js/app.js", "text/javascript; charset=utf-8"),
    "/assets/js/data.js": ("assets/js/data.js", "text/javascript; charset=utf-8"),
    "/assets/js/content.js": ("assets/js/content.js", "text/javascript; charset=utf-8"),
    "/assets/js/translations.js": ("assets/js/translations.js", "text/javascript; charset=utf-8"),
    "/assets/js/intro.js": ("assets/js/intro.js", "text/javascript; charset=utf-8"),
    "/assets/js/scroll.js": ("assets/js/scroll.js", "text/javascript; charset=utf-8"),
    "/assets/vendor/lenis.min.js": ("assets/vendor/lenis.min.js", "text/javascript; charset=utf-8"),
}


def create_server(port: int = 8765) -> ThreadingHTTPServer:
    """Bind to loopback only; never expose repository internals to the network."""

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            self.respond(include_body=True)

        def do_HEAD(self):
            self.respond(include_body=False)

        def respond(self, include_body: bool):
            path = urlsplit(self.path).path
            # Also preview GitHub Pages' repository subpath using the same allowlist.
            prefix = f"/{ROOT.name}"
            if path.startswith(prefix + "/"):
                path = path[len(prefix):]
            asset = PUBLIC_ASSETS.get(path)
            if asset is None:
                self.send_error(404)
                return
            try:
                data = (ROOT / asset[0]).read_bytes()
            except FileNotFoundError:
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header("Content-Type", asset[1])
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            if include_body:
                self.wfile.write(data)

    return ThreadingHTTPServer(("127.0.0.1", port), Handler)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()
    with create_server(args.port) as server:
        print(f"Serving {ROOT} at http://127.0.0.1:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
