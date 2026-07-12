<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/42efdb1f-f449-4594-ac7c-45abd536a44f

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   `npm install`
2. Create a local env file from `.env.example` and set your Gemini API key:
   `cp .env.example .env`
   Then edit `.env` and replace `MY_GEMINI_API_KEY` with your actual Gemini API key.
3. Start the app:
   `npm run dev`
4. Open the browser at `http://localhost:3000`

## Deploy with GitHub Pages

This project can be published as a static site via GitHub Pages. Note: the full Node/Express backend and `/api/*` routes will not run on GitHub Pages, so only the front-end UI will be available.

1. Push your code to GitHub.
2. Ensure the repository is named `Bhakti-Ka-Sangam`.
3. The GitHub Actions workflow will build the site and publish the `dist` output to the `gh-pages` branch.
4. Your site will be available at:
   `https://vivek050219.github.io/Bhakti-Ka-Sangam/`

### To deploy locally via GitHub Pages

- Run `npm install`
- Run `npm run deploy`

### GitHub Actions deployment

Any push to `main` will automatically build and publish the static site to GitHub Pages using the workflow in `.github/workflows/gh-pages.yml`.

