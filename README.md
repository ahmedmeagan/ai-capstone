# 🍄 AI Capstone — Family Calendar

An **80s-arcade / Super Mario themed family calendar** where each family member
is an 8-bit player sprite. Built end-to-end to practice the
**Plan → Build → Test → Fix → Repeat** agentic workflow, with a heavy focus on
the full testing pyramid.

> The app lives in [`calendar-app/`](calendar-app/).

## Quick start

```bash
cd calendar-app
npm install
npm run server   # Express API  -> http://localhost:3001
npm run dev      # Vite app      -> http://localhost:5173
```

## Features

- 8-bit **player sprites** for the whole family (procedurally generated)
- Events with **categories** (sports / school / party / doctor / dentist / other),
  **12-hour times**, and **notes**
- **Per-person tagging** (multi-select) — the tagged person's sprite shows on the event
- **Multi-day events** rendered as continuous **spanning bars** with lane stacking
- **Add / edit (double-click) / delete**, month navigation, hover-for-details

## Testing

Full pyramid, all green:

```bash
cd calendar-app
npm run test:all  # everything in one command: jest -> playwright -> eslint

# or individually:
npm test          # Jest unit + integration
npm run test:e2e  # Playwright end-to-end
npm run lint      # ESLint
```

## Docs

- [`calendar-app/README.md`](calendar-app/README.md) — app overview & testing pyramid
- [`calendar-app/DEMO.md`](calendar-app/DEMO.md) — demo script (incl. a 60-second version)
- [`calendar-app/CLAUDE.md`](calendar-app/CLAUDE.md) — project guide / architecture notes

## Stack

React 19 + Vite · Express 5 · Jest · Playwright · CSS (Press Start 2P + VT323)
