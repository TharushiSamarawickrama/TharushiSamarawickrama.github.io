# Tharushi.dev — developer portfolio

A React + TypeScript portfolio for Tharushi Samarawickrama, with a separate Cloudflare Worker contact API. The frontend is prepared for GitHub Pages; the API uses D1 and Turnstile. Nothing has been published. Review the content and design before enabling deployment.

## Features and stack

React 19, TypeScript, Vite, Tailwind CSS 4, React Router hash routes, Motion, Lucide icons, Cloudflare Workers, D1, Turnstile, Wrangler, Vitest, Playwright, ESLint, and GitHub Actions. Includes responsive dark/light themes, persistent preference, section navigation, project category/technology filtering, four project details routes, a print CV, photo fallback, reduced-motion support, semantic markup, contact validation, server-side verification, and rate limiting. CV download is intentionally disabled until a real PDF is configured. The form clearly offers email while the API is unconfigured.

## Software and installation (Windows 11)

Install Node.js 24 LTS, Git, and VS Code. Open this folder in VS Code and use Terminal > New Terminal (PowerShell).

```powershell
npm ci
npm run dev
```

Open the local address printed by Vite (normally http://127.0.0.1:5173). Stop a server with Ctrl+C. If PowerShell blocks npm.ps1, use `npm.cmd` instead of `npm`. The single root lockfile installs both frontend and Worker development tools; do not run a separate install in worker.

```powershell
npm run check
npm run build
npm run preview
npx playwright install chromium
npm run test:e2e
```

`check` runs strict frontend/Worker TypeScript checks, ESLint, and API unit tests. The API unit tests mock D1 and Siteverify; they do not prove live Cloudflare operation. Browser tests cover project filters, details and refresh, theme persistence, mobile navigation, photo fallback, CV print styles, custom 404, and viewport widths 320, 375, 390, 768, 1024, 1440, and 1920. See TESTING.md for actual local results and limits.

## Folder map

- `src/data/`: personal details, skills, experience, education, and typed projects.
- `src/components/`: shared layout, UI, filters, and contact form.
- `src/pages/`: homepage, project collection/details, CV, and 404.
- `src/styles/global.css`: theme, responsive layouts, and print rules; Tailwind is integrated through Vite.
- `public/`: profile photo, future screenshots/PDF, favicon, robots, and static 404.
- `worker/src/index.ts`: POST /api/contact only; no public message-reading endpoint.
- `worker/migrations/`: D1 schema.
- `tests/`: API tests and browser regression tests.
- `scripts/seo.mjs`: deployment-aware canonical, sitemap, and structured metadata.
- `.github/workflows/deploy.yml`: checks, production build, and Pages deployment.

## Editing content and assets

Edit `src/data/personal.ts` for shared personal information and settings. Edit the other files in `src/data/` for skills, experience, and education. Add project objects in `src/data/projects.ts`; routes and cards are generated automatically. The homepage statistic currently states the supplied four projects; update it if your project collection changes.

The supplied original was `profilephot.jpg` rather than `Tharushiii.webp`. An optimized WebP copy is used at `public/images/profile/Tharushiii.webp`; the original is preserved. Replace that file with your preferred original WebP, or change `settings.profileImage` once. Do not change facial features or substitute a generated portrait. If the file cannot load, the site shows a labeled initials fallback.

Add approved screenshots under `public/images/projects/`, then populate a project's `screenshots` array with paths such as `images/projects/poth-pola-home.webp` (no leading public/). Use compressed WebP images. Add verified `github` and `demo` URLs to the relevant object to enable buttons. Never add company source code, production data, or confidential screenshots. Current card artwork is deliberately labeled as concept artwork rather than pretending to be screenshots. Problem/solution descriptions paraphrase the supplied project purpose; detailed requirements and individual contributions remain subject to your review.

For your updated CV, place the PDF at `public/documents/cv.pdf`, then change `settings.cvPdf` from `null` to `'documents/cv.pdf'`. Shared CV controls then enable direct download while the `/resume` print route remains available. In the browser print dialog choose A4 and Save as PDF. Check print preview before sharing; browser headers/footers can be disabled in the dialog.

## Frontend environment

```powershell
Copy-Item .env.example .env.local
```

Edit `.env.local` and restart Vite:

| Variable | Value |
| --- | --- |
| VITE_CONTACT_API_URL | Full Worker endpoint ending `/api/contact` |
| VITE_TURNSTILE_SITE_KEY | Public widget site key |
| VITE_SITE_URL | Actual HTTPS portfolio root URL, only once known |
| VITE_BASE_PATH | `/` for user Pages; `/repository-name/` for project Pages |

All VITE variables are public build-time values. Never put secrets here. With no API/site key, direct email remains available and no fake success is shown. Forms accept a name (100 characters), email (254), subject (150), and message (5,000). A saved response is required before success. Repeated in-flight submissions are prevented. After any submission a new Turnstile token is required.

## Local Worker development

From the root:

```powershell
Copy-Item worker/.dev.vars.example worker/.dev.vars
npx wrangler d1 migrations apply portfolio-db --local --config worker/wrangler.jsonc
npx wrangler dev --config worker/wrangler.jsonc
```

Wrangler normally serves http://localhost:8787. Configure frontend API as `http://localhost:8787/api/contact`. For local integration, use the official Turnstile test site key `1x00000000000000000000AA` and the test secret supplied in `.dev.vars.example`. The Worker intentionally validates hostname and action: if a test token does not return your expected values, use a separate real development widget permitting localhost and its real secret. Never weaken production validation. API unit tests use deterministic Siteverify mocks; a real widget must be checked before launch. Keep both local frontend origins in ALLOWED_ORIGINS if switching between localhost and 127.0.0.1.

## Cloudflare deployment — only after review and authorization

1. Create a free Cloudflare account at https://dash.cloudflare.com/ and stay on the Workers Free plan.
2. Authenticate from this folder:

```powershell
npx wrangler login
npx wrangler d1 create portfolio-db --config worker/wrangler.jsonc
```

3. Copy the returned database ID into `worker/wrangler.jsonc` at `d1_databases[0].database_id`. The binding must stay `DB`. The placeholder must be replaced before deployment.
4. Apply the schema to the remote database:

```powershell
npx wrangler d1 migrations apply portfolio-db --remote --config worker/wrangler.jsonc
```

5. In Cloudflare > Turnstile create a free managed widget. Allow the actual Pages hostname, normally `tharushisamarawickrama.github.io` (no protocol or path). Use a separate development widget for localhost.
6. Store its private secret securely:

```powershell
npx wrangler secret put TURNSTILE_SECRET_KEY --config worker/wrangler.jsonc
```

Paste the secret only into Wrangler's prompt. Do not put it in source files, GitHub public variables, or frontend code.
7. Edit Worker vars. ALLOWED_ORIGINS is a comma-separated exact origin list, normally `https://tharushisamarawickrama.github.io,http://localhost:5173,http://127.0.0.1:5173`. Origins never contain paths. Set TURNSTILE_HOSTNAMES to your approved hostname(s), without protocol/path; TURNSTILE_ACTION must remain `contact`.
8. Deploy only when authorized:

```powershell
npx wrangler deploy --config worker/wrangler.jsonc
```

9. Use the returned free workers.dev address plus `/api/contact` as VITE_CONTACT_API_URL. Put the public widget key in VITE_TURNSTILE_SITE_KEY. Rebuild the frontend after changing build variables.
10. Test on the actual deployed site: valid message, invalid fields, expired verification, allowed and disallowed origins, and direct email fallback if offline. A successful UI message must correspond to a saved D1 row.
11. In the authenticated Cloudflare dashboard open Workers & Pages > D1 > portfolio-db > Console. Inspect messages with `SELECT id, name, email, subject, message, created_at, status FROM contact_messages ORDER BY created_at DESC LIMIT 50;`. Keep dashboard access private. Remove or archive old messages according to your retention needs. No public admin or read API exists.

The Worker accepts only JSON, limits streamed payloads to 20 KB, normalizes/validates fields, checks a honeypot, uses server-side Siteverify (including hostname/action), uses single-use Turnstile tokens, limits IP requests through a Worker rate-limit binding, and inserts via parameterized SQL. CORS is an origin restriction, not authentication; Turnstile and rate limits provide additional controls. Rate limits are approximate abuse controls, not strict global quotas. Failures return generic messages and never log message contents. No email notification service is configured. An optional future extension can send a notification after D1 confirms insertion; keep credentials in Worker secrets and do not treat email as active before testing.

## GitHub Pages deployment — only after review and authorization

1. Review the local site, public personal details, CV, and project content first. This workspace is not yet a Git repository and no remote has been created.
2. Create a public GitHub repository named `TharushiSamarawickrama.github.io`. The expected address, after successful deployment, is `https://tharushisamarawickrama.github.io/`.
3. When ready to publish, run these commands, using your actual repository URL:

```powershell
git init -b main
git add .
git commit -m "Build developer portfolio"
git remote add origin https://github.com/TharushiSamarawickrama/TharushiSamarawickrama.github.io.git
git push -u origin main
```

Check staged files for secrets before committing. Ignore rules exclude local credentials and build artifacts.
4. In repository Settings > Pages set Source to GitHub Actions. In Settings > Secrets and variables > Actions > Variables add the four public VITE variables described above. Use `/` for VITE_BASE_PATH and the actual Pages URL for VITE_SITE_URL.
5. Run the Deploy portfolio workflow from Actions, or push to main. It uses npm ci, type checking, lint, API tests, production build, and official Pages actions. Set up an environment approval rule if you want review before each publication. The workflow publishes future main pushes automatically once enabled.
6. Check the workflow's deployment URL. Verify photo, every project route, refresh, theme toggle, contact, and print CV over HTTPS.

For a regular repository (e.g. `portfolio`), set VITE_BASE_PATH to `/portfolio/` and VITE_SITE_URL to the real `https://tharushisamarawickrama.github.io/portfolio/` URL. Asset helpers preserve this prefix. Hash routes such as `/#/projects/poth-pola` survive refresh. Homepage section links use router query parameters such as `/#/?section=about` so they do not conflict with route hashes.

The SEO script generates a canonical URL, og:url, robots sitemap reference, and `dist/sitemap.xml` only when VITE_SITE_URL is configured. No fictional URL is shipped. Hash routes are client-side states, not independently indexable pages; the sitemap intentionally includes only the homepage. Metadata and structured Person/WebSite data are present in built HTML, but meaningful search indexing still depends on JavaScript rendering. A future static prerender solution is appropriate if per-project search indexing is needed.

## Troubleshooting and updates

- Blank Pages page or missing assets: verify VITE_BASE_PATH, including both slashes, then rebuild. Do not edit dist by hand.
- Site title/metadata URL missing: configure VITE_SITE_URL with the actual HTTPS root and rebuild.
- Contact form unavailable: set BOTH public API URL and site key and rebuild/restart. Direct email is always available.
- Verification rejected: check widget hostname, action `contact`, secret, and that tokens are fresh. Do not reuse tokens. Check production and development keys separately.
- CORS error: exact scheme/host/port must match ALLOWED_ORIGINS; no trailing slash/path. OPTIONS must allow Content-Type and POST.
- D1 errors: replace database ID, ensure binding DB, and run remote migrations. Check authenticated Cloudflare logs without logging personal content.
- Local API messages not in dashboard: local D1 is separate from remote D1.
- 429 response: wait at least one minute and obtain fresh verification.
- Fonts unavailable: system fallbacks are intentional.
- Build errors: use Node 24 and npm ci from root; do not remove the lockfile to resolve a mismatch casually.

To publish approved updates, edit source/data, run `npm run check`, `npm run build`, and browser tests, review locally, then commit/push to main. Backend changes need a separate Wrangler deploy; database schema changes should use a new migration rather than editing an already-applied migration.

## Free-tier limits and missing information

This architecture uses Pages, workers.dev, D1, Turnstile, and built-in rate limiting without a paid email service or custom domain. Free services have quotas and can reject requests when exhausted; review current Cloudflare dashboard limits before launch. Do not enable paid subscriptions, chargeable add-ons, or optional email providers without review. Retention and backups remain the account owner's responsibility.

Awaiting: updated CV PDF; verified project repository/demo URLs; approved screenshots; individual Poth Pola/Gymmy Foods/research contributions; final deployment URL; Cloudflare account, real D1 ID, production Turnstile keys, and live integration verification. Confirm the proposed content before publication. No invented achievements, accuracy statistics, testimonials, or private company materials are included.

Official references used: [Vite Pages deployment](https://vite.dev/guide/static-deploy), [Turnstile server validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), [Turnstile testing](https://developers.cloudflare.com/turnstile/troubleshooting/testing/), [D1 migration commands](https://developers.cloudflare.com/workers/wrangler/commands/d1/).

## Local verification summary

The completed local checks are recorded in [TESTING.md](TESTING.md): strict TypeScript, ESLint, 27 API/schema tests, 13 browser tests, production root/subdirectory builds, local D1 migration and insertion, and Worker dry run. The final audit reported zero vulnerabilities. No live deployment has been performed. If using installed Chrome for browser tests instead of downloading Chromium:

```powershell
$env:PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH='C:\Program Files\Google\Chrome\Application\chrome.exe'
npm run test:e2e
```
