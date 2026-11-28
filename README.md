# NewsMotion frontend prototype

This repository is a **static design prototype**, not the production NewsMotion/FastAPI service. `index.html` is its sole HTML entry point for local development and GitHub Pages.

## Project structure

```text
index.html                         GitHub Pages entry point
favicon.ico
assets/css/base.css                Base styles and components
assets/css/editorial.css           Editorial theme, responsive layout, transitions
assets/js/app.js                   Routing, page views, demo interactions
assets/js/data.js                  Newsroom settings, bilingual sample story, artwork, helpers
assets/js/content.js               Draft legal pages and FAQ content
assets/js/i18n.js                  Norwegian Bokmål interface translations
assets/js/scroll.js                Optional desktop smooth-scroll setup
assets/vendor/lenis.min.js         Bundled Lenis 1.3.29 (MIT)
scripts/serve.py                   Local-only, allowlisted preview server
tests/test_site.py                 Entry-point, asset, and server checks
tests/i18n.test.mjs                Translation and locale-data checks
.nojekyll                          GitHub Pages static-file setting
```

The JavaScript uses native browser ES modules; there is no build step or package install. Stylesheets and scripts load through relative URLs, so the site works at the repository subpath on GitHub Pages. Load the site through an HTTP server rather than opening `index.html` as a `file://` URL (browser module imports require HTTP).

Norwegian Bokmål is the default interface language. The footer's **Bytt Språk** button switches between Bokmål and English, updating the URL. Share a link with `?lang=en` before the hash route (for example `?lang=en#faq`) to open the same page in English. Links without `lang=en` open in Bokmål. When changing interface copy, update both the English source and its Bokmål translation; legal/FAQ copy has separate language versions in `assets/js/content.js`.

## Develop locally

From the repository root:

```sh
python scripts/serve.py --port 8765
```

Open `http://127.0.0.1:8765/` (or `/newsmotion-frontend/` to check the GitHub Pages subpath). The preview server serves only the listed public site assets, not `.git`, this README, source scripts, or tests. Changes to HTML/CSS/JS are read live; refresh the browser. Stop the server with Ctrl+C.

Run the regression checks with:

```sh
python -m unittest discover -s tests -v
node --test tests/i18n.test.mjs
```

If Node.js is installed, check JavaScript syntax with `node --check assets/js/app.js` and the other files in `assets/js/`.

## Publish on GitHub Pages

1. Commit and push `index.html`, `assets/`, `favicon.ico`, `.nojekyll`, and this README to `main`.
2. In the GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, then **main** and **/ (root)**. Save.
4. After Pages finishes publishing, open `https://ariandk.github.io/newsmotion-frontend/`.

If using GitHub Free, the repository must be public to use Pages. A custom domain is optional.

## Important limitations

- Sign-in is simulated: any valid-looking email continues to the sample workspace. Do not enter real credentials.
- Article processing, voiceover, and video generation are demonstrations only; no backend is connected.
- The legal pages identify themselves as drafts and need review before this is presented as a production service.
- Google Fonts are loaded from the internet. All application CSS and JavaScript are in `assets/`.

GitHub Pages can show this prototype; it cannot run the production Python/FastAPI application or provide real authentication.
