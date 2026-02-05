# Binix static site – Vercel deployment and analytics

This repository contains a static marketing site (single `index.html` with CSS/JS in `assets/`) prepared for deployment on Vercel. It includes an optional integration with Vercel Web Analytics that can be toggled via an environment variable at build time.

No custom `vercel.json` is required for deployment. Default Vercel settings for a static site or an "Other" framework work fine.

## Tech overview
- Pure static site: HTML + CSS + vanilla JS
- Simple Node build step to prepare a production bundle in `dist/`
- Optional Vercel Web Analytics injection controlled by an env var

## Prerequisites
- Node.js 18+ (LTS)
- npm (or another package manager)
- Optional: Vercel CLI for local prebuilt verification

## Setup
1. Install dependencies (only used by the build script):
   - Using npm:
     - `npm ci` (or `npm install`)
2. Create a `.env` file if you want to configure analytics locally:
   - Copy `.env.example` to `.env`
   - Update values as needed

## Environment variables
- ENABLE_VERCEL_ANALYTICS
  - Controls whether the Vercel Web Analytics script is injected during the build.
  - Accepted truthy values: `1`, `true`, `yes`, `on` (case-insensitive)
  - Example:
    - `.env` → `ENABLE_VERCEL_ANALYTICS=true`
    - Vercel Project Settings → Environment Variables → `ENABLE_VERCEL_ANALYTICS=true`

Notes:
- When disabled (default), no analytics script is included in the output bundle.
- When enabled, the build injects the following into the HTML just before `</body>`:
  - `<script defer src="/_vercel/insights/script.js"></script>`
- Web Analytics must also be enabled in your Vercel project for data to appear in the dashboard.

## Development
You have two options:

- Quick preview (no build):
  - Open `index.html` directly in your browser, or
  - Serve the root directory (for example): `npm run dev` (uses `npx serve`)

- Preview the production bundle (recommended):
  - `npm run build`
  - `npm run preview` (serves the `dist/` directory)

## Build
- `npm run build`
  - Cleans and creates `dist/`
  - Copies `assets/` to `dist/assets/`
  - Injects the Vercel Web Analytics script only if `ENABLE_VERCEL_ANALYTICS` is truthy

The generated production bundle lives in `dist/`.

## Testing
Basic manual checks:
- Open the site and validate layout/interaction (navigation, carousel, form behavior)
- If analytics are enabled, verify the analytics script is requested in the Network tab:
  - Look for `/_vercel/insights/script.js`

Optional: verify a production build locally using the Vercel CLI
- `npm i -g vercel`
- `vercel link` (link this repo to a Vercel project)
- `vercel build` (creates a local production build)
- `vercel deploy --prebuilt` (deploy the locally built output)

## Deployment to Vercel
1. Import the Git repository into Vercel.
2. Framework Preset: "Other" (or leave default static site detection)
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Environment Variables:
   - `ENABLE_VERCEL_ANALYTICS` → `true` or `false` (as needed per environment)
6. Enable Web Analytics in your project settings if you want analytics data in the Vercel dashboard.

No `vercel.json` is included, and none is required with the above settings.

## Default deployment settings
- No custom runtime or routes are needed; the site is fully static.
- Default Vercel caching/headers are sufficient for this project.
- You can adjust project-level settings (e.g., Analytics, Domains) from the Vercel dashboard without modifying this repo.

## Project structure
- `index.html` – Main static page
- `assets/css/styles.css` – Styles
- `assets/js/main.js` – UI interactions and enhancements
- `scripts/build.mjs` – Build script that prepares the `dist/` output and conditionally injects analytics
- `dist/` – Generated production output (ignored by Git)

## Notes on analytics
- The build-time toggle determines whether the analytics script is included in the generated HTML.
- In local development, you may see a 404 for `/_vercel/insights/script.js` if you are not running on Vercel—that’s expected and harmless.
- In Preview/Production deployments on Vercel, the script will resolve and report data when Web Analytics is enabled in the project.

## FAQ
- Do we need a `vercel.json`? No. The defaults work for this static site. If your project later needs custom headers, rewrites, or a non-standard output directory, you can introduce `vercel.json` then.
- Can we disable analytics without a rebuild? For this static site, the toggle is applied at build time. Change the env var and trigger a new deployment to change the behavior.
