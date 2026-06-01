# 🍄 Family Calendar

A retro, 80s-arcade-styled family calendar for tracking the boys' sports,
school events, and birthday parties. Built as a capstone exercise in the
**Plan → Build → Test → Fix → Repeat** agentic workflow, with a heavy focus on
the full testing pyramid.

## Stack

- **Frontend:** React 19 + Vite, hand-rolled month grid, pixel-art sprites
- **Backend:** Express REST API with a JSON-file store
- **Tests:** Jest (unit + integration) and Playwright (E2E)

## Running it

```bash
npm install
npm run server   # API on http://localhost:3001
npm run dev      # app on http://localhost:5173 (proxies /api -> :3001)
```

## Testing pyramid

| Layer | Tool | What it covers | Run |
|-------|------|----------------|-----|
| **Unit** | Jest | Date math (`lib/calendar`), validation (`server/events`), API client, pixel engine | `npm test` |
| **Integration** | Jest + supertest / RTL | REST endpoints, form → API → calendar flow | `npm test` |
| **E2E** | Playwright | Real browser: add → persist → delete, month nav | `npm run test:e2e` |

```bash
npm run test:all  # the whole pyramid + lint in one go (jest -> playwright -> eslint)

npm test          # all Jest unit + integration tests (e2e/ is ignored)
npm run test:e2e  # Playwright; auto-starts both servers
npm run lint      # ESLint
```

## Event model

`{ id, title, date (YYYY-MM-DD), category, time?, notes?, who? }`
where `category ∈ { sports, school, party, doctor, dentist, other }` and
`who ∈ { khalid, azmi, shafil, meagan }` (optional — tags an event to a family
member, shown as their 8-bit sprite on the pill).

## API

| Method | Path | Result |
|--------|------|--------|
| GET | `/api/events` | all events |
| GET | `/api/events/:id` | one event · 404 |
| POST | `/api/events` | 201 created · 400 validation errors |
| PUT | `/api/events/:id` | 200 updated · 404 · 400 |
| DELETE | `/api/events/:id` | 204 · 404 |

## Layout

```
server/        Express API (app factory + swappable store)
src/lib/       Pure logic: calendar dates, API client, pixel engine
src/sprites/   Pixel-art maps (Khalid & Azmi)
src/components/ React UI (Calendar, MonthGrid, EventForm, PixelSprite, ...)
e2e/           Playwright specs
tools/         Dev utilities (sprite + app screenshots)
```
