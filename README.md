# Growth OS — Daily Marketing & Traction Command System

**Growth OS** is a visual, mobile-ready, local-first daily execution system for founders and operators running multiple brands and social channels without losing focus or burning out.

Instead of trying to replace your content editor, scheduler, or external CRM, **Growth OS** acts as your **daily marketing guide & Growth Lead**: it tells you *what* to research, *what kind of content* to produce, *where* to engage, and *who* to reach out to within a focused **60–120 minute daily cap**.

---

## Why This Exists

Most founders fail at marketing not because they lack tools, but because they open 6 tabs with no clear daily checklist:

1. **Multi-brand overload** — juggling separate voices, products, and accounts every day.
2. **Blank-page paralysis** — not knowing what is trending right now or what top creators in the space are talking about.
3. **Zero accountability** — no simple daily timer, priority list, or outreach quota tracker you can follow on desktop or phone.

Growth OS solves this with a visual **Life-OS inspired dashboard** plus an integrated **Growth Lead Agent** that adapts to the platforms you operate on.

---

## How to Use It Daily (Your 60–120 Min Routine)

### 1. **Today (`Dashboard`) — Your Daily Guide**
- **Focus Clock & Daily Cap**: Start the live timer on any task and track how many minutes you have completed against your 60–120 minute cap.
- **Today Timeline & Top Tasks**: Work top-to-bottom through your daily checklist, with your highest-priority **Core** tasks pinned under **Top Tasks**.
- **Growth Lead Moves**: Tap **Suggest Moves** to have the built-in Growth Lead (or your connected AI model) analyze your active platforms + trending topics and propose algorithm-aligned actions. Tap `+ Today` or `+ Studio` to add them immediately.
- **Brand Goals & Habits (`M–S`)**: Watch progress bars move per brand and keep your daily streak alive with the weekly habit grid.
- **Quick Capture**: Jot down any trend, content idea, or quick task on the go.

### 2. **Radar — Domain Trends & Creators Watchlist**
- Switch by domain/brand to see **Trending in Space** (velocity score + suggested post format) and send any trend straight to **Studio**.
- Maintain an editable **Creators Watchlist** of voices you follow on X or LinkedIn. Log what they are talking about right now and turn their angle into an original post idea for your brand.

### 3. **Studio — Content Type & Format Ideas**
- A lightweight **Ideas → To Create → Posted** board focused strictly on **content type and angle** (`Carousel`, `Short Video`, `Static Graphic`, `X Thread`, `LinkedIn Post`) so you know exactly what to produce in your external design/video platform.

### 4. **Outreach — Daily Quotas & Engagement Checklist**
- Track concrete daily outreach volume without managing a heavy CRM (e.g., *Send 50 LinkedIn connection requests to US executives*, *DM 15 agencies*, *Message 15 security CTOs*) using `+1`, `+5`, and `+10` tap counters.
- Check off your daily comment targets across niche communities with copy-ready reply angles.

### 5. **Setup — Brand Scripts, Platforms & Your API Keys (BYOK)**
- **Brand Intro & Outreach Scripts**: Ready-to-copy 1-liner brand descriptions, intro connection notes, main outreach messages, and follow-ups for every conversation—editable directly in the UI.
- **Platforms You Operate On**: Add or remove any platform you actively run (`Fresh X`, `10k LinkedIn`, `YouTube Shorts`, `Instagram`, `Reddit`, `Newsletter`, etc.) along with its stage and algorithm focus.
- **Model & Scouting API Keys (BYOK)**: Works **100% offline with zero API keys** out of the box. Whenever you want live AI recommendations or automated trend scouting, add your own key in **Setup**:
  - **Growth Lead Model**: OpenAI, Google Gemini, Anthropic Claude, xAI Grok, or OpenRouter.
  - **Scouting APIs**: xAI Grok, Tavily Search, Serper Google Trends, or custom RSS feeds.
  - All keys stay on the server and are masked in browser responses.

---

## Mobile-First Design

Growth OS is built to run as a daily pocket guide on your phone as well as on desktop:
- Sticky bottom navigation dock (`Today`, `Radar`, `Ideas`, `Outreach`, `Setup`) on mobile viewports.
- Horizontally scrollable brand & format filter pills with touch-friendly `40px–44px` controls.
- Compact single-column stacking for Focus Timer, Today Schedule, Habits Matrix, and Outreach Counters.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 (soft Life-OS widget cards, custom CSS variables, responsive mobile layout)
- **Persistence**: Postgres in production, with a local PGlite database for development, via Next.js Route Handlers (`src/app/api/*`).

---

## Run Locally

```bash
git clone https://github.com/Vijendrapratap/Pratap_marketing_checklist.git
cd Pratap_marketing_checklist
npm install
npm run dev
```

Open **[http://localhost:3030](http://localhost:3030)** on your computer (or your machine's local network IP on mobile).

To customize the port:
```bash
npm run dev -- -p 4000
```

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── api-config/     # Save local BYOK LLM & scouting API keys
│   │   ├── content/        # Content type & format ideas CRUD
│   │   ├── creators/       # Creators Watchlist CRUD
│   │   ├── engage/         # Daily engagement checklist
│   │   ├── growth-agent/   # Growth Lead Agent (BYOK LLM + built-in algo engine)
│   │   ├── habits/         # M–S weekly habit toggles
│   │   ├── outreach/       # Daily outreach quota counters
│   │   ├── platforms/      # Operating platforms manager
│   │   ├── playbooks/      # Brand intro & outreach scripts
│   │   ├── radar/          # Trending topics & promotion to Studio
│   │   ├── settings/       # Daily minute cap & rollover mode
│   │   ├── state/          # Sanitized workspace hydration
│   │   └── tasks/          # Daily execution checklist
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── AccountsAndSettings.tsx
│   ├── BrandPill.tsx
│   ├── CommandOSApp.tsx
│   ├── ContentStudio.tsx
│   ├── EngageAndLeads.tsx
│   ├── ExecutionTimerBar.tsx
│   ├── MissionBoard.tsx
│   └── TopicRadar.tsx
├── lib/
│   ├── adapters/           # Extension contracts for external integrations
│   ├── api-helpers.ts
│   ├── db.ts               # Postgres / PGlite query helper
│   ├── seed-data.ts        # Starter brands, platforms, playbooks, and routines
│   └── store.ts            # Database persistence & secret masking
└── types/
    └── command-os.ts
```

---

## Security & Privacy Note

- `.pglite/`, `data/`, and `.env*` are listed in `.gitignore` so local database files and secrets are never pushed to GitHub.
- API keys saved through **Setup** stay on the server and are masked (`xxxx••••yyyy`) whenever sent back to the client UI.
