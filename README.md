# NewsMotion frontend prototype

This repository is a **standalone visual prototype**, not the production NewsMotion service. `index.html` is the GitHub Pages entry point; `NewsMotion-Newspaper.html` is the original named copy. `.nojekyll` makes Pages serve the static files without Jekyll processing.

## Publish on GitHub Pages

1. Commit and push `index.html`, `NewsMotion-Newspaper.html`, `favicon.ico`, `.nojekyll`, and this README to `main`.
2. In the GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, then **main** and **/ (root)**. Save.
4. After Pages finishes publishing, open `https://ariandk.github.io/newsmotion-frontend/`.

If using GitHub Free, the repository must be public to use Pages. A custom domain is optional.

## Important limitations

- The sign-in is simulated: any valid-looking email continues to the sample workspace. Do not enter real credentials.
- Article processing, voiceover, and video generation are demonstrations only; no backend is connected.
- The legal pages identify themselves as drafts and need review before this is presented as a production service.
- Google Fonts are loaded from the internet; other application CSS and JavaScript are included in the HTML file.

GitHub Pages is suitable for showing this prototype, not for running the production Python/FastAPI application or handling real authentication.
