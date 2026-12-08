# Suhaeb Nawab Shaik · Portfolio

A React and Vite portfolio for a final-year computer science engineering student. The homepage leads with LinkGuard, ScrapyV1, Taskflow, and MailBoard. Public case studies also cover WatchParty, LedgerLeaf, and the portfolio.

## Run locally

Use Node.js 22.12 or later.

```sh
npm --prefix frontend ci
npm --prefix frontend run dev
```

Open http://localhost:5173. This starts a public preview using the bundled project catalog, profile, skills, education, credentials, and résumé. The public pages remain available during a configured API outage.

### Editing and live updates

The existing Express and MongoDB backend provides authenticated editing and Socket.IO updates. Run it against a local or disposable database for development.

```sh
npm --prefix backend ci
```

Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env.local`. Set the backend connection string and signing secret, then run `npm --prefix backend run dev` and restart the frontend.

| Setting | Location | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | Frontend, at build time | Backend origin without `/api`. Leave empty for a public-only build. |
| `MONGODB_URI` | Backend | MongoDB connection string. |
| `JWT_SECRET` | Backend | Generate a random secret with at least 32 characters. |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Backend | Create the first administrator. The password needs 12+ characters and at most 72 UTF-8 bytes. |
| `CORS_ORIGINS` | Backend | Comma-separated allowed frontend origins. Required in production. |
| `PORT`, `NODE_ENV` | Backend | Local port defaults to 4000. Set `NODE_ENV=production` on Render. |

The UI uses the existing bearer-token flow and accepts live records for admin editing. Public case studies are reviewed content from the repository. Additional live project records appear after the case studies. Image uploads in the editors remain browser-local previews. Set a public image URL to show a custom image to all visitors.

## Content and design

- `frontend/src/content/projects.json` owns case study copy, links, statuses, and project ordering. `projects.ts` validates the catalog shape and holds LinkGuard’s benchmark data.
- `frontend/src/content/resume.json` holds the public profile and résumé-derived highlights. The default SWE PDF stays under `frontend/public/resume/`. Add role-specific PDFs there and list them in `resumeLinks` in `profile.js`. A configured additional résumé URL also appears in the contact section.
- `frontend/public/previews/` contains responsive WebP screenshots of the public project interfaces. Taskflow and MailBoard show their public sign-in screens. Keep preview copy and alternative text aligned with the screen shown.
- `backend/scripts/sync-resume.cjs` optionally synchronizes the bundled records to an authenticated API. It preserves additional records and does not run at startup. Set `PORTFOLIO_API_URL`, `PORTFOLIO_ADMIN_USERNAME`, and `PORTFOLIO_ADMIN_PASSWORD` in the process environment before invoking it.

## Verification

```sh
npm --prefix frontend run lint
npm --prefix frontend run typecheck
npm --prefix frontend run build
npm --prefix backend test
npm --prefix frontend audit
npm --prefix backend audit
cd frontend
npx playwright install chromium
npm run test:browser
```

The browser suite uses a production Vite build by default. It covers the seven requested widths, both themes, accessible navigation and dialogs, case-study refreshes, image loading and fallback, contact links, and the résumé PDF. Axe checks the homepage, case study, navigation destinations, and login dialog. Set `PLAYWRIGHT_CHANNEL=chrome` for an installed Chrome, or set `PORTFOLIO_SCREENSHOTS` to an absolute output directory to save the theme screenshots.

The optional admin integration tests require a locally running frontend and disposable backend. Set `PORTFOLIO_TEST_URL` and `PORTFOLIO_TEST_API` to their local origins and provide `PORTFOLIO_TEST_USERNAME` and `PORTFOLIO_TEST_PASSWORD`. Run `npm run test:browser -- tests/editor.spec.js` from `frontend/`. These tests check API failure and real login, editing, and live updates across two browser sessions.

### Lighthouse baseline and review build

Scores below are from Lighthouse 12.8.2 in headless Chrome on local production builds served with gzip compression. Mobile used the default simulated throttle and desktop used the desktop preset. The baseline used a read-only local fixture API to load the existing page. The review build used its bundled public content and the Vercel headers. These are local measurements.

| Build | Performance | Accessibility | Best practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Baseline, mobile | 94 | 100 | 100 | 100 |
| Review build, mobile | 99 | 100 | 100 | 100 |
| Baseline, desktop | 76 | 100 | 100 | 100 |
| Review build, desktop | 100 | 100 | 100 | 100 |

## Vercel deployment

Use the existing Vercel project and the `frontend/` root directory. Select the Vite preset, install with `npm ci`, build with `npm run build`, and publish `dist`. Keep the existing domain and its `VITE_API_URL` if the editable backend is in use. For a preview with editing enabled, add that exact preview origin to the backend’s allowed origins.

The Vercel configuration serves existing deep links and case studies through the SPA rewrite. It also sets security headers and caching for hashed assets and project previews. If the inline theme initializer or structured data in `index.html` changes, recompute its SHA-256 hash in the Content Security Policy. For the existing Render backend, use the `backend/` root, `npm ci --omit=dev`, `npm start`, and health path `/api/health`.

Review the Vercel preview, résumé file, case-study deep links, themes, and admin access before promoting the approved build to production.
