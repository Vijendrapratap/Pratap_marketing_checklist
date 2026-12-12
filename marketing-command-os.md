# Pratap Marketing Command OS

## Goal
Build a local-first, zero-API-required Next.js web application that gives Pratap a visual daily checklist, 1–2 hour time-boxed execution system, topic/competitor radar, multi-format content factory (static, carousel, video), and lead/outreach CRM across **Synthex.studio**, **Codesstellar**, and **Pratap AI Innovations**.

## Architecture
- **Stack:** Next.js (App Router) + TypeScript + Pure Tailwind CSS (custom accessible components, no external UI kit bloat).
- **Persistence (Zero-API Phase):** Local server-side persistence via Next.js Route Handlers backed by a local data store (`data/command-os.json` or Node SQLite), pre-seeded with Pratap's real products, accounts, daily routine templates, and sample radar topics.
- **Future API Readiness:** Clean adapter boundary (`src/lib/adapters/`) with stubbed interfaces for X/Twitter, Grok, LinkedIn, Trends/RSS, and Email SMTP/Resend so API keys can be connected later without rewriting UI or workflows.

## Tasks
- [x] Task 1: Scaffold Next.js + TypeScript + Tailwind v4 app and design tokens (`--paper`, `--ink`, brand accents for Synthex, Codesstellar, Pratap AI) → Verify: `npm run dev` renders styled shell with zero console errors.
- [x] Task 2: Build local persistence store & API routes (`/api/tasks`, `/api/radar`, `/api/content`, `/api/leads`, `/api/settings`) seeded with real products (Synthex Content OS/Ads Harness/Rival Radar/SEO/GMB; Codesstellar PQC Blockchain/Wallet/Encrypted DB/Red Team Agent; Pratap AI $5k–$10k AI Readiness consulting) → Verify: `curl` GET/POST/PATCH persist across page reload.
- [x] Task 3: Build **Today's Mission Board** (visual daily checklist, 60–120m daily time budget bar, live block focus timer, "3 Non-Negotiables" lock, streak counter, custom task creation) → Verify: Checking tasks updates progress ring, streak, and time budget in real time.
- [x] Task 4: Build **Exploding Topics & Competitor Radar** (manual + curated trend intake for AI Marketing & Cybersecurity/PQC, competitor watchlist tracker, 1-click "Send to Content Studio" triage) → Verify: Adding/triaging a trend creates a linked draft in Content Studio.
- [x] Task 5: Build **Multi-Format Content Studio & Carousel Builder** (Static, Carousel slide editor with live visual preview + PNG/PDF/print export, Video script/hook cards, Grok/AI prompt generator for copy-paste use without APIs, brand voice presets) → Verify: Creating a 5-slide carousel updates live preview and exports cleanly.
- [x] Task 6: Build **Engagement Queue & Outreach Lead CRM** (daily sniper engagement checklist for 10k LinkedIn & X accounts, lead magnet tracker, email capture & outreach sequence stages, personalized copy-ready email/DM templates) → Verify: Moving a lead across stages updates pipeline counts and saves notes.
- [x] Task 7: Build **Integrations & Weekly Cadence Settings** (visual connector status panel showing API-ready slots for X, Grok, LinkedIn, Trends, Email + daily time-budget calibration 60–120m) → Verify: Changing daily budget recalibrates Today's Mission Board capacity.
- [x] Task 8: Verification pass (`npm run lint`, `npx tsc --noEmit`, `npm run build`, and live UI/browser check) → Verify: Zero TS/lint/build errors and all core flows work end-to-end.

## Done When
- [x] All 3 brands and 4 social accounts are operational in one visual daily workflow calibrated to 1–2 hours/day.
- [x] No external API keys are required to run, plan, create carousels/scripts, track leads, and complete daily checklists.
- [x] `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass cleanly.
