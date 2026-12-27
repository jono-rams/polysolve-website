# PolySolve Website — Architecture

## 1. Overview & Tech Stack
The PolySolve website is the documentation portal, landing page, and interactive web solver for the `polysolve` Python polynomial root-finding library (Numba CPU / CUDA GPU genetic algorithm). It is a static-first, client-interactive web application with no local database or user authentication; live polynomial computations in `/demo` are delegated via a browser Web Worker to an external hosted solver API.

- **Framework & Runtime:** Next.js `15.5.10` (App Router), React `19.0.0`, TypeScript `5` (`strict: true`)
- **Styling & UI:** Tailwind CSS `4` (`@tailwindcss/postcss`, `tw-animate-css`), Radix UI primitives (`accordion`, `dialog`, `label`, `slot`, `tabs`, `tooltip`), Lucide icons, `next-themes` (light default, dark toggle), `prism-react-renderer`, `react-wrap-balancer`
- **Fonts:** `Space_Grotesk` (`--font-space-grotesk`) and `JetBrains_Mono` (`--font-jetbrains-mono`) via `next/font/google`
- **Worker & Solver Integration:** Native Web Worker (`public/api-worker.js`) calling `https://polysolve-api.jono-rams.work`; legacy browser-WASM worker (`public/pyodide-worker.js`, Pyodide `v0.29.0` + `polysolve==0.5.1`) remains in `public/` unused by `/demo`
- **Analytics & Hosting:** `@vercel/analytics/next` (always mounted) and optional Google Analytics (`components/GoogleAnalytics.tsx` gated on `NEXT_PUBLIC_GA_ID`); targeted for Vercel deployment

## 2. Folder Map
- `app/` — Next.js App Router pages, root layout (`layout.tsx`), and global styles (`globals.css`)
- `app/page.tsx` — Marketing landing page (A/B/C hero experiment, capabilities grid, benchmarks)
- `app/changelog/page.tsx` — Release history page (ISR 1h) synced with Gitea Releases API + static fallback
- `app/demo/page.tsx` — Interactive live polynomial solver workbench (6 operation tabs + GA options + sticky output console + GA4 calculation attribution)
- `app/docs/` — Shared docs layout (`layout.tsx` with version selector & sidebar), legacy unversioned redirects (`/docs/<slug>` -> `/docs/v1.0.0/<slug>`), and versioned doc trees (`v0.6.0` through `v1.0.0`), each containing 8 section pages
- `components/` — Site chrome (`Header.tsx`, `Footer.tsx`, `DonateLink.tsx`, `theme-provider.tsx`, `GoogleAnalytics.tsx`), landing visuals (`HeroExperiment.tsx`, `HomeInteractiveStages.tsx`), changelog (`ChangelogTimeline.tsx`), and docs helpers (`CodeBlock.tsx`, `DocsPagination.tsx`)
- `components/ui/` — Reusable Radix/Tailwind primitives (`accordion`, `alert`, `button`, `card`, `input`, `label`, `sheet`, `tabs`, `tooltip`)
- `lib/` — Site config (`site-config.ts`), hero A/B assignment (`ab-testing.ts`), GA4 event helpers (`analytics.ts`), changelog loader/fallback (`changelog.ts`), version registry (`docs-versions.ts`), sidebar section list (`docs-navigation.ts`), and `cn` class helper (`utils.ts`)
- `public/` — Web Workers (`api-worker.js`, `pyodide-worker.js`), brand logos (`logo.png`, `PolySolve-Logo.png`), and 10 `v1.0.0` benchmark PNG charts (real, complex, stability, real-roots, extreme, ablation)
- `types/global.d.ts` — Global `Window` augmentations for Google Analytics (`dataLayer`, `gtag`)

## 3. Data Schema & Configuration
There is no database, ORM, or user auth system. All state is either static in-repo configuration or ephemeral React client state:

- **Docs Version Registry (`lib/docs-versions.ts`):** `DOC_VERSIONS = ["v0.6.0", "v0.6.1", "v0.6.2", "v0.6.3", "v0.7.0", "v0.8.0", "v0.9.0", "v1.0.0"]`, `DEFAULT_DOCS_VERSION = "v1.0.0"`. Helper functions `isDocsVersion`, `parseDocsPathname`, and `buildDocsHref` drive version switching and active sidebar state.
- **Docs Section Registry (`lib/docs-navigation.ts`):** Ordered 8-item `docsSections` array (`introduction`, `installation`, `quick-start`, `function-class-api`, `ga-options-api`, `quadratic-solve-api`, `cuda-acceleration`, `benchmarks`).
- **Demo Client State (`app/demo/page.tsx`):** Coefficient strings (`coeffs1`, `coeffs2`), evaluation `xValue`, derivative order `nValue`, formatted previews (`formattedFunc1`, `formattedFunc2`), and `gaOptions` (`find_complex`, `num_of_generations`, `data_size`, `mutation_strength`, `elite_ratio`, `crossover_ratio`, `mutation_ratio`, `selection_percentile`, `blend_alpha`, `root_precision`).
- **Hero Experiment (`lib/ab-testing.ts`, `components/HeroExperiment.tsx`):** Uniformly assigns `hero_variant` in `["code", "stability", "mini_solver"]`, persisted via cookie and `localStorage` (`polysolve_ab_hero_v1`, 30 days). Supports non-persisted QA overrides via `?hero=code|stability|mini_solver`.
- **GA4 Events (`lib/analytics.ts`):** `hero_experiment_exposure` (once per session, sets `user_properties.hero_variant`, skipped on forced `?hero=`), `hero_interaction`, `hero_cta_click`, `donate_click`, and `demo_calculation_run`.
- **Donations (`lib/site-config.ts`, `components/DonateLink.tsx`):** Links header (desktop + mobile) and footer to Gumroad `https://support.jono-rams.work/l/support-polysolve` ($1 USD minimum, pay what you want).
- **Environment Variables (`.env.local`):**
  - `NEXT_PUBLIC_GA_ID` (optional) — Google Analytics measurement ID; omits `<GoogleAnalytics />` when unset.
- **Security & Access Rules:** Fully public read-only site; no credentials or secrets are stored client-side. External API calls are unauthenticated JSON `POST` requests from the browser Web Worker.

## 4. API & Middleware Contracts
There are no Next.js API routes (`app/api/`) or Next.js middleware (`middleware.ts`). Routing redirects are handled in Server Components, and computation is handled via the Web Worker bridge to the external PolySolve API.

### Page Routes & Redirects
- `/` — Landing page
- `/changelog` — Release history (ISR `revalidate = 3600`, fetches `https://gitea.jono-rams.work/api/v1/repos/jono/PolySolve/releases?limit=50` with `FALLBACK_CHANGELOG` fallback)
- `/demo` — Interactive Live Solver
- `/docs` -> redirects to `/docs/v1.0.0/introduction`
- `/docs/<slug>` -> redirects to `/docs/v1.0.0/<slug>` for all 8 section slugs
- `/docs/<version>` -> redirects to `/docs/<version>/introduction`
- `/docs/<version>/<slug>` — Static documentation page for any supported `<version>` and `<slug>`

### Web Worker Bridge (`app/demo/page.tsx` <-> `public/api-worker.js`)
- **Inbound to Worker:** `{ type, payload, id? }`
  - `type: "format"` — `payload: string` (comma-separated coeffs), `id: 1 | 2` (debounced 350ms)
  - `type: "solve"` — `payload: { coeffs: string, options: Record<string, number | boolean> }`
  - `type: "evaluate"` — `payload: { coeffs: string, xVal: string }`
  - `type: "derivative"` — `payload: { coeffs: string }`
  - `type: "nth_derivative"` — `payload: { coeffs: string, n: string }`
  - `type: "add" | "multiply"` — `payload: { coeffs1: string, coeffs2: string }`
- **Outbound from Worker:**
  - Success: `{ type: "result", requestType: string, payload: string, id?: number }`
  - Error: `{ type: "error", payload: string }` (`"Failed to fetch"` triggers the offline server alert banner; format errors are silently ignored)

### External Solver HTTP API (`https://polysolve-api.jono-rams.work`)
All endpoints accept `POST` with `Content-Type: application/json`, no auth headers:
- `POST /format` — Req: `{ coeffs: string }` -> Res `200`: `{ formatted_string: string }`
- `POST /solve` — Req: `{ coeffs: string, options: GAOptions }` -> Res `200`: `{ result: string }`
- `POST /evaluate` — Req: `{ coeffs: string, xVal: string }` -> Res `200`: `{ result: string }`
- `POST /derivative` — Req: `{ coeffs: string }` -> Res `200`: `{ result: string }`
- `POST /nth_derivative` — Req: `{ coeffs: string, n: string }` -> Res `200`: `{ result: string }`
- `POST /add` — Req: `{ coeffs1: string, coeffs2: string }` -> Res `200`: `{ result: string }`
- `POST /multiply` — Req: `{ coeffs1: string, coeffs2: string }` -> Res `200`: `{ result: string }`
- **Error Format:** Non-2xx returns JSON `{ detail?: string }`; worker throws `detail || response.statusText`.

## 5. Local Run & Verification
- **Install:** `npm install`
- **Run Dev Server:** `npm run dev` -> `http://localhost:3000` (Landing: `/`, Live Solver: `/demo`, Docs: `/docs`)
- **Lint:** `npm run lint` (`next lint`)
- **Production Build:** `npm run build`
- **Production Start:** `npm run start` -> `http://localhost:3000`
- **Tests:** No automated test runner configured yet; verify changes with `npm run lint`, `npm run build`, and manual checks on `/`, `/demo`, and `/docs/v1.0.0/introduction`.

## 6. Phased Build Plan
- [x] **Phase 1: Core Landing & Theme System** — Landing page with interactive polynomial canvas, quick-start code stage, capabilities grid, benchmarks showcase, and light/dark theme toggle.
- [x] **Phase 2: Versioned Documentation Portal** — Static versioned docs (`v0.6.0`–`v1.0.0`), shared sidebar layout, version switcher, pagination, and legacy route redirects.
- [x] **Phase 3: Live Solver Workbench** — `/demo` UI with 6 polynomial operations, GA options accordion, presets, and `api-worker.js` integration to `polysolve-api.jono-rams.work`.
- [ ] **Phase 4: Worker & Dependency Hygiene** — Move `API_BASE_URL` to an env var (`NEXT_PUBLIC_SOLVER_API_URL`), remove or wire up unused `pyodide` / `comlink` deps and `public/pyodide-worker.js` (or add an automatic client-side fallback when the API is offline).
- [ ] **Phase 5: Docs Maintenance & Release Workflow** — Add next `polysolve` version docs (`v0.9.0+`) or consolidate duplicated versioned TSX pages into shared templates/MDX to reduce maintenance overhead.
- [ ] **Phase 6: Automated Verification** — Add Playwright/Vitest smoke tests for landing, docs navigation/version switching, and `/demo` worker message flows.
