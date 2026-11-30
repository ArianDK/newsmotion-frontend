# NewsMotion frontend prototype

This repository is a **static design prototype**, not the production NewsMotion/FastAPI service. `index.html` is its sole HTML entry point for local development and GitHub Pages.

## Project structure

```text
index.html                         GitHub Pages entry point
favicon.ico
assets/images/link-preview.jpg      Social-sharing artwork (1464 × 590)
assets/css/base.css                Base styles and components
assets/css/editorial.css           Editorial theme, responsive layout, transitions
assets/js/app.js                   Routing, page views, demo interactions
assets/js/data.js                  Newsroom settings, bilingual sample story, artwork, helpers
assets/js/content.js               Draft legal pages and FAQ content
assets/js/translations.js          Norwegian Bokmål interface translations
assets/js/intro.js                 First-visit welcome, dismissal, and local storage
assets/js/scroll.js                Desktop smooth-scroll setup and navbar direction logic
assets/vendor/lenis.min.js         Bundled Lenis 1.3.29 (MIT)
scripts/serve.py                   Local-only, allowlisted preview server
tests/test_site.py                 Entry-point, asset, and server checks
tests/translations.test.mjs        Translation and locale-data checks
.nojekyll                          GitHub Pages static-file setting
```

The JavaScript uses native browser ES modules; there is no build step or package install. Stylesheets and scripts load through relative URLs, so the site works at the repository subpath on GitHub Pages. Load the site through an HTTP server rather than opening `index.html` as a `file://` URL (browser module imports require HTTP).

Norwegian Bokmål is the default interface language. The footer's **Bytt Språk** button switches between Bokmål and English, updating the URL. Share a link with `?lang=en` before the hash route (for example `?lang=en#faq`) to open the same page in English. Links without `lang=en` open in Bokmål. When changing interface copy, update both the English source and its Bokmål translation; legal/FAQ copy has separate language versions in `assets/js/content.js`.

The `<head>` includes Open Graph and large-card metadata using the supplied English link-preview concept. `assets/images/link-preview.jpg` is its green NewsMotion artwork; the title, description, and displayed domain are drawn by the receiving messaging or social app, not baked into the image. Both Norwegian and English site URLs render the same English sharing card because static crawlers read the same `index.html` and usually do not run the client-side locale switch. The metadata points to this prototype's public GitHub Pages URL, **not** the separately hosted `newsmotion.dev` service shown in the mockup. After publishing the updated repository, verify that the absolute image URL resolves publicly; local preview alone cannot update an already shared card or guarantee a particular app's rendering/cache.

The welcome curtain runs once on a browser's first home-page visit (not on direct links to other routes). It holds for about 1.7 seconds, then reveals the homepage in roughly 0.86 seconds from the bottom up while the welcome text fades and the wordmark shrinks into the **actual header wordmark**. During the transition the header's copy is hidden so the flying wordmark can take its place without a double-logo flash; it reappears once the curtain clears. A stable scrollbar gutter prevents the hero and wordmark from jumping at handoff. It has a **Hopp over / Skip intro** control and is skipped for reduced-motion visitors. The flag `newsmotion.welcome.v1` lives in that browser's `localStorage` only: it is not a user account or cross-device preference and can reset in private browsing or when site data is cleared. To preview it again, remove that key in DevTools Application → Local storage and reload the home page. To disable the experiment without changing the rest of the site, set `window.NM_WELCOME_ENABLED = false` in `index.html`; the standalone implementation lives in `assets/js/intro.js` and the welcome styles in `assets/css/editorial.css`.

The homepage navbar slides upward as soon as scrolling down begins, including within the opening hero. Scrolling up brings it back; keyboard focus reveals it even when tucked away. It remains visible for reduced-motion visitors. The thin decorative rules on desktop mastheads align with the wordmark's vertical center, rather than the bottom border. On signed-in and public pages, right-hand header actions sit a modest distance in from the page edge (with a smaller inset on phones). All mastheads use the same pair of wordmark-anchored decorative lines and the same responsive length at a given viewport width, with room reserved for the widest built-in newsroom controls. They cap at 440px and disappear together at widths of 1100px and below rather than shrinking into stubs or overlapping controls. If a future custom control exceeds the reserved space, its header can shorten the lines further to preserve clearance. The login screen retains its centered NewsMotion header and uses a warm-paper, two-column composition: dark-green/red editorial statement at left and a light sign-in card at right, stacking on narrow screens. Its optional password field is visual demo UI only: the app never reads, submits, or stores its value; only the demo email is checked client-side, and no live authentication exists. Navigation between every distinct page uses the same 550 ms native View Transition “Focus Shift”: both content snapshots overlap with a small scale/blur/opacity change while the separately named masthead stays still. The background interpolates between the existing landing, login, and other-page colors. Browser Back/Forward uses the same route transition. Initial page loads, same-page updates, and language switches do not replay the transition. Reduced-motion visitors and browsers without View Transitions change pages immediately; rapid repeated navigation skips the unfinished transition. Authentication and workspace behavior remain unchanged.

Motion references: [Codrops’ Page Preloading Effect](https://tympanus.net/codrops/2014/08/05/page-preloading-effect/) for the branded curtain/reveal pattern; [web.dev’s animation guide](https://web.dev/articles/animations-guide/) for transform/opacity transitions; and MDN’s [reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) and [localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) guidance. The animation is original CSS/JS, not copied code.

## Develop locally

From the repository root:

```sh
python scripts/serve.py --port 8765
```

Open `http://127.0.0.1:8765/` (or `/newsmotion-frontend/` to check the GitHub Pages subpath). The preview server serves only the listed public site assets, not `.git`, this README, source scripts, or tests. Changes to HTML/CSS/JS are read live; refresh the browser. Stop the server with Ctrl+C.

Run the regression checks with:

```sh
python -m unittest discover -s tests -v
node --test tests/translations.test.mjs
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
