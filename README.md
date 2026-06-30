# The War Room — Offseason Tracker

A cyberpunk-styled, hyper-personalized offseason simulator covering four
leagues across two roster systems:

- **Pro**: NBA, NFL — multi-team trade machine with live NBA CBA
  (apron/salary-matching) and NFL (cap space/dead money) validation.
- **College**: NCAAB, NCAAF — transfer portal & high school recruiting
  Target Board with an algorithmic Match Score, graduating-senior
  tracking, and conference standings.

Plus a live rumor wire with a "Simulate This" What-If engine, multiple
isolated save-file sandboxes, and a Social Hub for publishing and voting
on trade/recruiting scenarios.

## Data disclaimer

Team names/cities are real franchises and programs; **all player names,
contracts, ratings, draft picks, recruiting rankings, and rumors are
fictional**, generated deterministically from a seeded random number
generator (`src/data/`). No real athlete data is used anywhere in this
app. See `src/data/names.ts` for the generated name pools.

## Stack

React + TypeScript + Vite, Tailwind CSS, Zustand (persisted to
`localStorage`), react-router-dom (`HashRouter`, for GitHub Pages
compatibility). See `docs/ARCHITECTURE.md` for the full rationale and the
production-backend target this client-only build is designed to migrate
onto.

## Development

```bash
npm install
npm run dev      # http://localhost:5173/Off-season-tracker/
npm run build    # type-checks then builds to dist/
```

## Deployment

Pushes to `main` build and publish automatically to GitHub Pages via
`.github/workflows/deploy.yml`. Enable Pages on the repo with source set
to "GitHub Actions" (Settings → Pages) for this to take effect.

## Docs

- `docs/DATABASE_SCHEMA.md` — relational schema blueprint
- `docs/ALGORITHMS.md` — rating, win-projection, cap-validation, and
  match-score algorithms
- `docs/COMPONENT_HIERARCHY.md` — Trade Machine component tree
- `docs/ARCHITECTURE.md` — tech stack and production-scale design
