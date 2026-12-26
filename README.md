# aftermath · The decision ledger

> **What if you chose *differently*?**
> An interactive consequence and counterfactual reasoning lab built for **ConstructEd 2026**.
>
> **Live Demo:** https://aftermath-three.vercel.app · **Guided Demo:** https://aftermath-three.vercel.app/demo · **Repository:** https://github.com/Tuxhar01/AfterMath

![Aftermath desktop hero](docs/images/hero-desktop.png)

## The Problem
Most learning tools ask students for a single right answer. In real life, a choice that looks cheaper or safer today can collapse when a shock arrives later—and a student can even pick the **right answer for the wrong reason**.

**Aftermath** lets learners live through realistic decisions first:

1. **Predict** what will happen before committing a choice.
2. **Experience** the consequence through receipts, budgets, and live visuals.
3. **Rewind** a single decision on the exact same timeline to compare alternative futures.
4. **Diagnose & Repair** misconceptions separated from arithmetic slips or guessing.
5. **Apply** the principle inside an unfamiliar context with zero hints and locked first attempts.

## Five Simulations · Four Learning Levels
| # | Simulation | Duration | Core Concept |
|---|---|---|---|
| 01 | **First salary** | 12 months | Equal-horizon totals & cash-flow timing |
| 02 | **Campus water** | 4 days | Stock, flow, capacity & overflow |
| 03 | **Newsroom** | 4 rounds | Base rates, precision & recall |
| 04 | **Print shop** | 4 days | Contribution margin, fixed cost & waste |
| 05 | **Power grid** | 4 hours | Peak hourly limits vs total energy |

Every lab supports four genuinely parameterized progression levels (`01 Observer`, `02 Explorer`, `03 Strategist`, `04 Architect`) with distinct numeric constraints, horizons, and evidence-based advancement recommendations that never lock advanced content.

| Mobile Hero | Scenario Explorer | Isometric 3D Workspace |
|---|---|---|
| ![Aftermath mobile hero](docs/images/hero-mobile.png) | ![Power grid scenario](docs/images/scenario-grid.png) | ![Water 3D reservoir](docs/images/workspace-water-3d.png) |

## Architecture & Tech Stack
- **Frontend:** React 18, TypeScript (strict), Vite 5, React Router 6
- **Motion & 3D:** GSAP inline SVG choreography (6 authoritative editorial SVGs in `src/illustrations/`) + lazy-loaded Three.js isometric scenes (`WaterTank3D`, `PowerGrid3D`, `PrintShop3D`) with automatic 2D SVG fallbacks under `prefers-reduced-motion` or WebGL unavailability
- **Persistence & Validation:** Dexie (IndexedDB transactions with command UUID idempotency and revision checking) + Zod schemas
- **Typography:** Self-hosted `@fontsource/newsreader`, `@fontsource/manrope`, `@fontsource/ibm-plex-mono` (zero external font requests)
- **Testing:** Vitest (unit, 9,216-path reference parity, diagnosis journeys, content schemas) + Playwright (Chromium, Firefox, WebKit + `@axe-core/playwright`)
- **Optional API:** `api/explain.ts` — allowlisted server-side explanation adapter, disabled by default (`EXPLAIN_ENABLED=false`)

```text
src/domain/          Pure deterministic reducers, level configs, grading, misconception diagnosis
src/content/         Versioned lab packages, A/B/C & practice probe banks (57 unique items)
src/application/     Transactional commands, idempotency, single-source-of-truth selectors
src/adapters/        Dexie IndexedDB storage, session-only fallback, optional API client
src/illustrations/   Six editorial SVG assets (hero, salary, water, newsroom, print, grid)
src/features/        Landing page, simulation workspace, comparison studio, reports, 3D scenes
api/                 Optional server-only explanation endpoint (disabled by default)
evaluation/          Voluntary student pilot protocol, consent, review checklist & CSV template
brief/               Preserved reference reducer, golden fixtures & specification
```

## Local Setup & Verification
Requires Node `>= 20` (tested on `v22.17.0` / npm `10.9.2`). No API keys or paid services are needed.

```bash
npm ci
npm run dev                  # Local dev server (http://localhost:5173)
npm run typecheck            # Strict TypeScript check
npm run lint -- --max-warnings=0
npx vitest run               # Unit, parity, diagnosis & schema tests (37 tests)
npm run check:ref            # Original 9,216-path salary reference check
node scripts/audit-items.mjs # Item bank uniqueness audit (57/57 unique IDs)
npm run build                # Production build to dist/
npm run test:e2e             # Cross-browser Playwright suite
```

## Privacy, Offline & Deployment
- **Local-first privacy:** No accounts, analytics, or external telemetry. All learner data stays in the browser with session-only mode and full local deletion controls in **Settings**.
- **Offline-ready:** Self-hosted fonts, bundled inline SVGs, and service-worker caching allow all five labs to run offline after initial load.
- **Deployment:** Configured for Vercel via [vercel.json](vercel.json) with SPA fallback (excluding `/api/*`, `/assets/*`, `/brand/*`, `/favicon.svg`, `/sw.js`), immutable asset caching, and strict security headers (`EXPLAIN_ENABLED=false` by default; see `.env.example`).

## Educational Evaluation & Honest Limitations
- **Pilot status:** **No real student pilot data has been collected yet (`N = 0`).** Outcome metrics are withheld honestly until consenting adult volunteer data is collected using [evaluation/PILOT_GUIDE.md](evaluation/PILOT_GUIDE.md) and analyzed with `node scripts/evaluate-pilot.mjs`.
- **Assessment bank:** While all 20 lab-level combinations use genuinely distinct engine parameters, constraints, and horizons, the 57-item A/B/C/practice assessment bank is currently shared across levels.
- **Human checks pending:** Independent blind curriculum review (`evaluation/BLIND_REVIEW.md`) and manual NVDA/VoiceOver screen-reader verification remain open owner actions.

## Attribution & Transparency
- Built for **ConstructEd 2026**.
- Developed with transparent AI-assisted engineering workflows (Google Antigravity / coding assistant); all mathematical outputs are verified deterministically against the preserved reference reducer (`node brief/check.mjs`) and automated test suites.
- See [LICENSES.md](LICENSES.md) for dependency and font license notices.
