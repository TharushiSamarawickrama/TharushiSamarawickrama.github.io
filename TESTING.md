# Verification report

Verified locally on 12 December 2026 with Node 24.16.0, npm 11.13.0, and installed Google Chrome. No account deployment or public publication was performed.

| Check | Actual result |
| --- | --- |
| Dependency installation and lockfile | Passed; package-lock.json generated |
| Frontend and Worker strict TypeScript | Passed (`npm run typecheck`) |
| ESLint source checks | Passed; generated Wrangler output excluded |
| API/schema automated tests | 27 passed across two files (`npm test`) |
| Browser regression suite | 13 passed in 28.5 seconds |
| Production build | Passed; final default base `/` |
| Full dependency audit | Zero vulnerabilities after fixes |
| Production-only audit | Zero vulnerabilities |
| Worker deployment dry run | Passed; bundle 6.46 KiB, gzip 2.22 KiB; no upload |
| Local Wrangler D1 migration | Applied successfully |
| Real local D1 insert/readback/defaults | Passed; synthetic row removed afterward |
| GitHub Pages `/portfolio/` production smoke | Passed: photo, project details, refresh, repeated section links, static 404 home path |
| Conditional SEO generation | Passed for canonical and sitemap; final build has no unconfirmed canonical/sitemap URL |
| Browser runtime errors during review | None observed |

Browser tests cover 320, 375, 390, 768, 1024, 1440, and 1920 pixel widths with no horizontal overflow; mobile menu and closing behavior; category/technology filters; all four detail routes; route refresh; unknown routes; persistent theme; printable CV visibility under print media; missing-image fallback; and honest unconfigured contact behavior. Configured-contact tests use a mocked widget and API to verify required-field/email errors, loading, duplicate prevention, confirmed success, backend failure, and email fallback.

API tests cover valid normalized submissions, parameterized insert values, invalid email, missing/empty/overlong fields, control characters, JSON/body/content-type limits, unsupported methods, allowed/disallowed CORS and preflights, honeypot, missing/invalid/duplicate token responses, incorrect hostname/action, Siteverify outage, rate limits, database exceptions/failed inserts, and unavailable public reading routes. The separate real SQLite schema test checks defaults and constraints. Siteverify and the API test D1 binding are mocks; actual local D1 was tested independently using Wrangler. Production Cloudflare integration remains unverified.

The first browser run found two issues: error text changed accessible input names, and decorative title punctuation affected exact heading lookup. The form now uses explicit labels with separately described error messages; decorative punctuation is hidden from assistive technology. The second full suite passed. A later lint run found generated Worker output and was fixed by excluding `**/.wrangler/**`; the final full source check passed.

Production main JavaScript: 419.61 kB / 135.51 kB gzip. Styles: 32.64 kB / 7.85 kB gzip. Details/CV/404 routes are split into separate chunks. Original JPEG preserved; optimized portrait is 800 × 1067 WebP, 154,712 bytes. These are measured build sizes, not Lighthouse scores.

Desktop dark/light and mobile screenshots were captured and visually inspected. Review artifacts are under ignored `test-results/review/`; repeat browser runs may clear this directory. No Lighthouse score or full WCAG audit is claimed. Browser print styles were verified; check your browser's actual A4 print preview before sharing the CV.

The supplied IT Qubes URL was accessible. GitHub and LinkedIn destinations were preserved exactly as supplied, but could not be verified by the browsing tool. Link hrefs and mail/tel destinations are implemented; manually confirm profile visibility before publishing.

## Still pending

- Real production Turnstile widget and secret; actual hostname/action behavior.
- Real Cloudflare account authentication, D1 ID, remote migration, Worker deployment, allowed origins, and live saved-message confirmation.
- GitHub remote, Actions execution, Pages URL, HTTPS and live routing checks.
- Updated CV, verified project links and approved screenshots, individual project contributions where not provided.
- Publication authorization following your review.

Repeat local checks with `npm run check`, `npm run build`, and `npm run test:e2e`. Install the bundled browser with `npx playwright install chromium`, or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to your installed browser executable before running the browser suite. Preview the built app with `npm run preview`.
