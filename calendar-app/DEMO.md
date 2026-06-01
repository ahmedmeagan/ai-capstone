# 🍄 Family Calendar — Demo

Live app: **http://localhost:5173** (`npm run server` + `npm run dev`)

---

## ⏱️ 60-second version

> **Family Calendar** is an 80s-arcade-themed calendar where each family member
> is an 8-bit player sprite. I built it end-to-end to practice the
> **Plan → Build → Test → Fix → Repeat** agentic workflow, with a heavy focus on
> testing.
>
> *(show header)* The family — Khalid, Azmi, Shafil, Meagan — are procedurally
> generated pixel sprites; the art is code.
>
> *(add an event)* Pick a category, a 12-hour time, and tag who it's for — their
> sprite shows on the event. *(set an end date)* Multi-day events render as one
> continuous bar that spans the days and stacks when events overlap.
> Double-click to edit, × to delete.
>
> Under the hood it's a full-stack app — React + Vite front end, an Express REST
> API — with **92 automated tests** across the full pyramid: unit, integration,
> and Playwright end-to-end, all green.
>
> The best part was the workflow itself: the **Test** step caught real bugs a
> demo wouldn't — a duplicate-React crash, a dropdown covering the submit button,
> even glasses that looked like a ninja mask. That's the discipline I was
> practicing.

---

## 🎬 90-second live demo flow

1. **Player Select header** — Khalid, Azmi, Shafil, Meagan as 1UP–4UP pixel
   sprites (procedurally generated, not hand-drawn).
2. **Add an event** — title + **category** (sports/school/party/doctor/dentist/
   other → colored pill + emoji) + **12-hour time** + **who** (multi-select
   dropdown → their sprite appears on the event).
3. **Multi-day event** — set an End date → renders as **one continuous bar
   spanning the days**, stacking into lanes when events overlap.
4. **Double-click** an event to edit, **×** to delete, **hover** for full details.
5. **Month navigation** with ◄ ►.

## 📊 By the numbers

- **92 automated tests, all green:** 88 Jest (unit + integration) + 4 Playwright E2E
- **Full testing pyramid:**
  - *Unit:* date math, event validation, API client, pixel-art engine
  - *Integration:* REST API (supertest), form → API → calendar (React Testing Library)
  - *E2E:* real browser — add → reload (persists) → edit → delete, multi-day spans, nav
- **0 lint errors**, clean production build

> **Run it live:** `cd calendar-app && npm run test:all`
> (runs jest → playwright → eslint and ends all-green)

## 🛠️ Technical highlights

- **Procedural pixel-art sprites** — a generator (`tools/gen-sprites.mjs`) draws
  each person from circles/rects in a 32×46 grid, scaled 2× for sharpness. The
  art is *code*, regenerated on demand.
- **Spanning-bar calendar layout** — multi-day events use a per-week CSS-grid
  overlay with greedy **lane assignment** so overlapping events don't collide.
- **Full-stack with a real REST API** — Express backend with a swappable store
  (in-memory for tests, JSON file in prod) so the API is testable without a port.

## 🐛 The story that sells the workflow — bugs the TEST phase caught

- A **duplicate-React install** (silent browser crash) — caught by a component test.
- A **stale backend** rejecting new data after a model change.
- The **Who dropdown overlapping the Add Event button** — caught by Playwright's
  click-interception check.
- **Glasses that looked like a ninja mask** and **hair that looked like buns** —
  caught by *looking at rendered screenshots* (the test step for visual work).

## 🧱 Stack

React 19 + Vite · Express 5 · Jest · Playwright · CSS (Press Start 2P + VT323)

> Also wrote a **`CLAUDE.md`** so the AI keeps full project context for future
> enhancement sessions.
