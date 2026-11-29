"""Static-entry and local-server regression checks (stdlib only)."""

import re
import threading
import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import urlopen

from scripts.serve import PUBLIC_ASSETS, ROOT, create_server


class AssetParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.scripts = []
        self.inline_styles = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "link" and attrs.get("href", "").startswith("./"):
            self.links.append(attrs["href"])
        if tag == "script":
            self.scripts.append(attrs)
        if tag == "style":
            self.inline_styles += 1


class StructureTests(unittest.TestCase):
    def test_social_preview_matches_supplied_card(self):
        entry = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('property="og:title" content="NewsMotion — Video tools for Norwegian newsrooms"', entry)
        self.assertIn('property="og:description" content="Create, edit and publish vertical news videos from articles, images and voice."', entry)
        self.assertIn('property="og:url" content="https://ariandk.github.io/newsmotion-frontend/"', entry)
        self.assertIn('property="og:image" content="https://ariandk.github.io/newsmotion-frontend/assets/images/link-preview.jpg"', entry)
        self.assertIn('property="og:image:width" content="1464"', entry)
        self.assertIn('property="og:image:height" content="590"', entry)
        self.assertIn('name="twitter:card" content="summary_large_image"', entry)
        self.assertIn('name="description" content="Create, edit and publish vertical news videos from articles, images and voice."', entry)
        self.assertIn('/assets/images/link-preview.jpg', PUBLIC_ASSETS)
        self.assertTrue((ROOT / 'assets/images/link-preview.jpg').is_file())

    def test_single_small_entry_point(self):
        entry = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertFalse((ROOT / "NewsMotion-Newspaper.html").exists())
        self.assertNotIn("/NewsMotion-Newspaper.html", PUBLIC_ASSETS)
        self.assertIn('<html lang="nb"', entry)
        self.assertLess(entry.index("<head>"), entry.index("<body>"))
        self.assertLess(len(entry.splitlines()), 60)
        parser = AssetParser()
        parser.feed(entry)
        self.assertEqual(parser.inline_styles, 0)
        self.assertEqual(len(parser.scripts), 3)
        self.assertNotIn("src", parser.scripts[0])  # Early, bounded first-paint gate.
        self.assertEqual(parser.scripts[1]["src"], "./assets/vendor/lenis.min.js")
        self.assertEqual(parser.scripts[2]["type"], "module")
        self.assertEqual(parser.scripts[2]["src"], "./assets/js/app.js")
        self.assertIn("./assets/css/base.css", parser.links)
        self.assertIn("./assets/css/editorial.css", parser.links)
        for asset in parser.links + [script["src"] for script in parser.scripts if "src" in script]:
            self.assertIn("/" + asset.removeprefix("./"), PUBLIC_ASSETS)

    def test_import_graph_and_assets_exist(self):
        app = (ROOT / "assets/js/app.js").read_text(encoding="utf-8")
        imports = re.findall(r"^import\s+.*?\s+from\s+['\"](\./[^'\"]+)['\"]", app, re.M)
        self.assertEqual(set(imports), {"./data.js", "./content.js", "./scroll.js", "./translations.js", "./intro.js"})
        for path, (relative, _) in PUBLIC_ASSETS.items():
            with self.subTest(path=path):
                self.assertTrue((ROOT / relative).is_file())


class PreviewServerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = create_server(port=0)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = f"http://127.0.0.1:{cls.server.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=3)

    def test_serves_only_exact_public_asset_bytes(self):
        for prefix in ("", f"/{ROOT.name}"):
            for route, (relative, content_type) in PUBLIC_ASSETS.items():
                with self.subTest(route=prefix + route), urlopen(self.base + prefix + route, timeout=3) as response:
                    data = (ROOT / relative).read_bytes()
                    self.assertEqual(response.status, 200)
                    self.assertEqual(response.headers["Content-Type"], content_type)
                    self.assertEqual(response.read(), data)
                    self.assertEqual(int(response.headers["Content-Length"]), len(data))

    def test_head_is_supported_and_private_files_are_denied(self):
        from urllib.request import Request

        with urlopen(Request(self.base + "/assets/js/app.js", method="HEAD"), timeout=3) as response:
            self.assertEqual(response.status, 200)
            self.assertEqual(response.read(), b"")
        for route in ("/.git/config", "/README.md", "/scripts/serve.py", "/assets/js/../vendor/lenis.min.js",
                      "/NewsMotion-Newspaper.html", f"/{ROOT.name}/NewsMotion-Newspaper.html",
                      f"/{ROOT.name}/.git/config", f"/{ROOT.name}/scripts/serve.py"):
            with self.subTest(route=route), self.assertRaises(HTTPError) as error:
                urlopen(self.base + route, timeout=3)
            self.assertEqual(error.exception.code, 404)
            error.exception.close()


if __name__ == "__main__":
    unittest.main()
