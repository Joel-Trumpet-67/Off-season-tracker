# Architecture

## What's actually deployed

The War Room ships today as a fully static, client-only single-page app:

- **React 18 + TypeScript + Vite.** Vite's dev server and Rollup-based
  build keep iteration fast and the production bundle small (~255 KB JS /
  20 KB CSS gzipped-equivalent before compression).
- **Tailwind CSS** with a custom theme (`tailwind.config.js`) for the
  cyberpunk-sports-management look — dark base palette plus per-league
  neon accents (NBA blue, NFL green, college orange).
- **Zustand + the `persist` middleware**, backed by `localStorage`, stands
  in for a backend database. Four stores: `sandboxStore` (save files,
  trades, commits, what-ifs), `userPrefsStore` (favorites),
  `socialStore` (published scenarios, votes, comments), and a
  non-persisted `rumorStore` for the live wire.
- **`HashRouter`** (react-router-dom), not `BrowserRouter` — deliberate,
  so client-side routes (`#/trade-machine`, `#/target-board`, etc.) work
  on GitHub Pages without server-side rewrite rules, since GitHub Pages
  serves static files with no fallback routing.
- **Deterministic seeded mock data** (`src/data/`): a mulberry32 PRNG
  seeded from string hashes generates the "master" rosters, contracts,
  draft picks, conferences, recruiting pools, and rumor wire. Same seed →
  same data on every load, so the app behaves like it has a real backend
  without needing one.
- **GitHub Actions → GitHub Pages** (`.github/workflows/deploy.yml`):
  `npm ci && npm run build`, then `actions/deploy-pages` publishes `dist/`
  on every push to `main`.

This gets the entire spec — multi-save sandboxes, live rumor wire with
What-If simulation, multi-team trade machine with CBA/cap math, college
portal/recruiting, social hub — running with zero hosting cost and zero
server ops, which is the right trade for a project-page deployment target.

## Why client-only data won't scale past a demo

`localStorage` caps out around 5-10 MB per origin and isn't shared across
devices or users — every visitor gets their own generated "master" world
and their own sandboxes, with no way to share a save file with a friend or
see someone else's published scenario as anything but a static snapshot
already baked into `socialStore`'s seed data. That's fine for a personal
offseason toy; it's the wall a real product hits immediately.

## Production target architecture

If this moved off GitHub Pages onto real infrastructure, the natural next
shape:

- **Postgres** (see `DATABASE_SCHEMA.md`) as the system of record for
  master rosters and per-user sandbox overrides — the override-diff model
  already used client-side (`sandboxEngine.ts`) maps directly onto sparse
  override tables, so the migration is additive rather than a rewrite.
- **Redis** for two things the client currently fakes: (1) caching
  recomputed team ratings/projections per sandbox so `recomputeTeam()`
  doesn't re-run on every read under load, and (2) pub/sub fan-out for the
  rumor wire.
- **A WebSocket (or SSE) gateway** replacing `useMockRumorFeed`'s
  `setInterval` polling — rumors get pushed to connected clients the
  moment they're ingested, and a "Simulate This" toggle becomes a real
  mutation request instead of a local store update.
- **An ingestion worker** (cron or queue-driven) that's the actual source
  of "live" rumors in production — scraping/aggregating from sports-data
  providers, normalizing into the `RumorEvent` shape, writing to Postgres,
  and publishing to Redis for the WebSocket gateway to broadcast.
- **A thin API layer** (tRPC or REST) in front of Postgres for trade
  execution, portal commits, and social-hub writes — `sandboxEngine.ts`'s
  pure functions (`validateTrade`, `executeTrade`, `commitTarget`,
  `toggleRumor`) port over almost unchanged as the request handlers'
  business logic, since they were already written as pure state
  transforms independent of where the state lives.
- **Auth** (e.g. session cookies via a provider like Lucia/Auth.js) to
  replace the implicit single-anonymous-user model `localStorage` gives
  today, since multi-user save files and the social feed both need real
  accounts.

None of this is required for the current deliverable — GitHub Pages
hosting a static SPA is the explicit, correct target for this build — but
the codebase's data-access boundary (`useSandboxData.ts` hooks +
`sandboxEngine.ts` pure functions) is shaped so that swapping the
underlying store for real network calls wouldn't require touching any
page or component code.

## Heavy math placement

Cap math (NBA apron/matching, NFL dead money) and rating/projection
recomputation are all synchronous, pure, and cheap at this data scale (a
few hundred players, a handful of teams in a trade) — they run directly on
the client on every keystroke via `useMemo`, which is why the Trade
Machine's status bar updates live as players are selected with no
debounce or loading state needed. At production scale (real historical
data, season-long simulation, many concurrent sandboxes) this is the
logic that would move server-side behind the API layer described above,
both to keep client bundles light and to make recomputation cacheable
across users viewing the same master data.
