# Growth OS

Growth OS is a local-first marketing and sales checklist for founders managing multiple brands. The starter workspace has 15 daily tasks totaling 90 minutes across Pratap AI, Codesstellar, and Synthex Studio. AptusHire starts paused. No external account or API key is required.

## Run locally

Use Node.js 22 or 24 and npm.

```bash
npm ci
npm run dev
```

Open [localhost:3030](http://localhost:3030). On smaller screens, open the menu in the top left to switch views or brands.

## Daily workflow

- **Today** groups tasks by brand. Switch between Marketing and Sales or filter by channel and completion. Expand a task for steps, notes, a countdown timer, and links to relevant tools. Completing every step checks off the task. The daily budget measures planned minutes.
- **Routines** lets you edit repeating tasks and mark weekly habits. Choose a guide or write your own steps. Turn off **Repeat daily** to keep a task only for today. Use **Suggest actions** to generate ideas from the selected brands’ platforms and radar topics.
- **Lead pipeline** tracks contacts, stages, follow-up dates, message drafts, and notes. Open the follow-up reminder on Today to see due leads. Won and Closed leads no longer trigger reminders.
- **Topic radar** collects topics and creator observations. Send a topic to **Content studio** to track it from idea to posted. Publishing, emailing, and messaging happen in your own tools.
- **Outreach** tracks daily volume and engagement targets.
- **History** shows past checklists, notes, and completed steps. The streak counts consecutive completed days before today.
- **Settings** holds the 60–120 minute budget, rollover preference, brand scripts, platforms, and optional provider keys.

Use **+** next to Brands to create a brand and select its daily guides. Use the three-dot menu on Today to rename a brand, change its audience, or pause it. Select a paused brand in the sidebar to resume it. Paused brands retain their routines and leads and stay off Today.

## Accounts and workspace storage

Sign up with an email and password. Each signed-in person gets a private workspace that starts from the starter checklist. Sessions use an httpOnly cookie. If `SESSION_SECRET` is set, that value signs the cookie. Otherwise the app generates a secret once and stores it in Postgres. The cookie is marked Secure only on HTTPS.

Development uses an embedded Postgres database in `.pglite/`. Run one development server per database directory. New accounts start from seed data and do not import `data/command-os.json` or the old shared workspace row.

Set `DATABASE_URL` for persistent Postgres storage in production. The build runs `scripts/migrate.mjs` after Next.js compiles. Use `DATABASE_URL_UNPOOLED` for migrations if the main URL uses a transaction pooler. Without a database URL, a local production preview uses a temporary in-memory database. Published Cursor apps require a database URL.

The calendar follows Dubai time. On the first visit or refresh after midnight, the previous checklist moves to History, active routines start fresh, and outreach counters reset. **Carry-Over** keeps up to 12 unfinished one-off tasks for review. **Fresh Reset** leaves them in History. Weekly habits reset on Monday.

API keys are stored in plaintext in the server database and masked in browser responses. If you configure a model, **Suggest actions** can send brand, platform, and radar details to the selected provider. The built-in strategy works without a model. Scouting keys and feed URLs are configuration only. Radar entries are manual.

## Verify changes

```bash
npm run lint
npx tsc --noEmit
npm run build
npm test
```

The integration tests run against the most recent production build on a temporary loopback port. They use an isolated in-memory PGlite database for migration, daily rollover, brand management, tasks, leads, and growth suggestions. Rebuild after source changes before running them.
