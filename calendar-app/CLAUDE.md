# Family Calendar — Project Guide (CLAUDE.md)

Instructions and context for working on this project. Read this first when
returning to enhance the app.

## What this is

An **80s-arcade / Super Mario themed family calendar** for tracking the boys'
sports, school events, birthday parties, doctor/dentist appointments, and
multi-day trips. It is a **capstone exercise in the Plan → Build → Test → Fix →
Repeat agentic workflow**, with a deliberate focus on the full testing pyramid.

The family (rendered as 8-bit "1UP/2UP/3UP/4UP" player sprites):
- **Khalid** (6) — round glasses, curly hair, olive puffer vest
- **Azmi** (4) — curly hair, gray-blue sweater, holding a pumpkin
- **Shafil** (dad) — black "LA" cap, beard, taupe hoodie
- **Meagan** (mom) — blonde hair, eyelashes, pink turtleneck

## Stack

- **Frontend:** React 19 + Vite, hand-rolled month grid, procedural pixel-art sprites
- **Backend:** Express 5 REST API with a JSON-file store
- **Tests:** Jest (unit + integration, supertest, React Testing Library) + Playwright (E2E)

## Commands

```bash
npm install
npm run dev        # Vite dev server on :5173 (proxies /api -> :3001)
npm run server     # Express API on :3001 (writes server/events.data.json)
npm run test:all   # whole pyramid + lint in one go (jest && playwright test && eslint .)
npm test           # all Jest unit + integration tests (e2e/ is excluded)
npm run test:e2e   # Playwright E2E (auto-starts BOTH servers)
npm run lint       # ESLint (must stay clean)
node tools/gen-sprites.mjs        # preview sprites -> /tmp/family-hd.png
node tools/gen-sprites.mjs write  # regenerate src/sprites/family.js
node tools/screenshot-app.mjs http://localhost:5173 /tmp/app.png  # screenshot running app
```

## Layout

```
server/            Express API — app factory + swappable store
  events.js          domain model: validateEvent, normalizeEvent, CATEGORIES, PEOPLE
  store.js           createMemoryStore (tests) + createFileStore (prod)
  app.js             createApp(store) -> express app (routes)
  index.js           entry: file store + listen
src/lib/
  calendar.js        pure date logic: buildMonthMatrix, addMonths, todayParts,
                     to12h, datesInRange  (month is 0-indexed, like JS Date)
  api.js             fetch client (listEvents/createEvent/updateEvent/deleteEvent)
  categories.js      CATEGORIES for the UI (keep in sync with server)
  pixelSprite.js     buildRects/spriteToSvg — run-length-merge a char grid to SVG
src/sprites/
  family.js          GENERATED sprite data — DO NOT hand-edit (see Sprites below)
src/components/
  EventCalendar.jsx  top-level container: loads events, renders spanning-bar weeks
  Calendar.jsx       month state + prev/next nav
  MonthGrid.jsx      presentational grid; renderWeek(week) draws the events overlay
  EventForm.jsx      add/edit form (edit mode when given an `event` prop)
  WhoSelect.jsx      multi-select "Who" dropdown (checkbox panel)
  TimeSelect.jsx     12-hour Hour:Minute AM/PM picker
  PixelSprite.jsx    renders a sprite as crisp SVG
  PlayerBar.jsx      the 1UP–4UP family header
tools/
  gen-sprites.mjs    procedural sprite generator (SOURCE OF TRUTH for sprites)
  render-sprites.mjs / screenshot-app.mjs  dev screenshot helpers
e2e/                 Playwright specs + global-setup (wipes ephemeral data file)
```

## Event model

`{ id, title, date, category, time?, notes?, who?, endDate? }`

- `date` / `endDate` — `YYYY-MM-DD`. `endDate` present + after `date` ⇒ multi-day.
- `category` ∈ `sports | school | party | doctor | dentist | other`
- `time` — stored 24h `HH:MM`; **always displayed 12-hour** via `to12h()`.
- `who` — **array** of person ids (`khalid|azmi|shafil|meagan`); legacy single
  strings are tolerated on read.

API: `GET /api/events`, `GET /api/events/:id`, `POST` (201/400),
`PUT /api/events/:id` (200/404/400), `DELETE` (204/404).

## Architecture notes & gotchas (IMPORTANT)

- **Split `node_modules`:** dev tooling (jest, testing-library, playwright) lives
  in the **repo root** `node_modules`; app deps (react, express) live in
  `calendar-app/node_modules`. This causes a **duplicate-React** hazard — Jest
  forces a single copy via `moduleNameMapper` in `jest.config.cjs`. Don't remove
  those react/react-dom mappings. (Consolidating to one `node_modules` is a
  possible future cleanup.)
- **Config files are `.cjs`** (jest/babel/setupTests) because `package.json` is
  `type: module`. There must be exactly one of each — don't reintroduce `.js`
  duplicates (Jest refuses to run with two configs).
- **Server tests** use `@jest-environment node` (docblock at top of the file).
- **Sprites are generated.** Edit `tools/gen-sprites.mjs`, then run
  `node tools/gen-sprites.mjs write`. Never hand-edit `src/sprites/family.js`.
  Artwork is drawn in a 32×46 "design space" and scaled ×2 (`S=2`) onto a 64×92
  grid for smoothness. `FAMILY` is the single source of truth (exported with
  `FAMILY_BY_ID`, `PERSON_IDS`); per-person consts are local-only.
- **CATEGORIES and PEOPLE are duplicated** in `server/events.js` and the frontend
  (`src/lib/categories.js`, `src/sprites/family.js`). Keep them in sync (there are
  comments flagging this).
- **Restart the API after changing server code** — `node server/index.js` does
  not hot-reload, and a stale server returns confusing 400s.

## Spanning-bar rendering (multi-day)

`MonthGrid` renders each week as a `position: relative` row of day cells plus an
absolutely-positioned **events overlay** (`.month-grid__events`) — a 7-column
grid aligned to the day cells. `EventCalendar.renderWeek(week)` computes, per
event overlapping that week: the start/end columns (clipped to the week), then
assigns **lanes** via greedy interval scheduling so overlapping events stack.
Each bar is placed with `grid-column: start / span N` and `grid-row: lane`.
Multi-day events that cross a week boundary render as one segment per week.
Bars carry `data-testid="event-pill"`, `data-start`, and `data-span`.

## Theme

Fonts: **Press Start 2P** (headings/buttons/labels) + **VT323** (body), loaded in
`index.html`. Palette CSS vars in `index.css` (sky/brick/coin/pipe/ink). Category
pills are colored per category with an emoji injected via
`.event-pill--<cat> .event-pill__label::before`.

## Testing conventions

- Keep the suite green before considering a change done — run **`npm run test:all`**
  (jest + playwright + eslint), or the three individually.
- Event bars are found in tests by `data-testid="event-pill"`; assert spans/start
  via `data-span` / `data-start` (events are NOT inside `[data-date]` cells — they
  live in the week overlay).
- Multi-day assertions should **sum `data-span`** rather than counting bars, so
  they're robust to week-boundary splits.
- Playwright `webServer` starts both servers; `e2e/global-setup.js` wipes the
  ephemeral data file (`e2e/.events.tmp.json`) so runs are isolated. When editing
  the Who dropdown flow, remember to open it (`button "Who"`) before ticking
  checkboxes, and close it before clicking Add Event.

## Working style

Work in **small Plan → Build → Test → Fix increments and pause for review** after
each. Surface what TEST caught and how FIX resolved it. For visual/sprite work, a
screenshot IS the test step — render and actually look before declaring done.

## Known limitations / future ideas

- Pills truncate in narrow cells (full text is in the hover tooltip). A
  click-to-expand day detail could help.
- A week with more than ~4 lanes of events can overflow the cell height (no
  "+N more" yet).
- Deleting any segment of a multi-day event deletes the whole event (no
  per-day removal).
- Minute picker is in 5-minute steps.
- Security: never commit API keys; the app uses no secrets and there is no `.env`.
