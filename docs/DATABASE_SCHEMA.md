# Database Schema Blueprint

The deployed build is a static, client-only app (see `ARCHITECTURE.md`) that
generates and persists its data entirely in the browser. This document
specifies the relational schema The War Room would use in a production
backend — the shape the client-side types in `src/types/index.ts` are
designed to map onto directly.

Target engine: PostgreSQL. Conventions: `uuid` primary keys, `timestamptz`
for all timestamps, `jsonb` for sparse override/snapshot payloads that don't
warrant their own join tables.

## Core reference tables (read-only "master" data)

```sql
CREATE TABLE leagues (
  code            text PRIMARY KEY,           -- 'NBA' | 'NFL' | 'NCAAB' | 'NCAAF'
  kind            text NOT NULL,              -- 'PRO' | 'COLLEGE'
  name            text NOT NULL,
  roster_size     int NOT NULL,
  cap_label       text NOT NULL
);

CREATE TABLE conferences (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  league_code     text NOT NULL REFERENCES leagues(code),
  name            text NOT NULL
);

CREATE TABLE teams (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  league_code     text NOT NULL REFERENCES leagues(code),
  conference_id   uuid REFERENCES conferences(id),
  city            text NOT NULL,
  name            text NOT NULL,
  abbreviation    text NOT NULL,
  accent          text NOT NULL,
  prestige        int,                        -- college only
  cap_total       numeric,                    -- pro only
  cap_space       numeric,                    -- pro only, derived but cached
  luxury_tax_line numeric,                    -- NBA only
  apron           numeric,                    -- NBA only
  dead_money      numeric,                    -- NFL only
  wins            int NOT NULL DEFAULT 0,
  losses          int NOT NULL DEFAULT 0,
  rating          numeric NOT NULL DEFAULT 0, -- recomputed, see ALGORITHMS.md
  projected_wins  numeric NOT NULL DEFAULT 0
);

CREATE TABLE players (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  league_code           text NOT NULL REFERENCES leagues(code),
  team_id               uuid REFERENCES teams(id),   -- null = free agent / unsigned recruit
  name                  text NOT NULL,
  position              text NOT NULL,
  overall               int NOT NULL,
  age                   int,
  class_year            text,                        -- college only: FR/SO/JR/SR/GR
  is_graduating         boolean NOT NULL DEFAULT false,
  health                text NOT NULL DEFAULT 'HEALTHY',
  injury_note           text,
  recruit_tier          text,                        -- college targets: ELITE/BLUE_CHIP/SOLID/SLEEPER
  national_rank         int,
  recruit_pool          text,                        -- 'HIGH_SCHOOL' | 'TRANSFER_PORTAL'
  home_state            text,
  created_at            timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE player_contracts (
  player_id                 uuid PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  contract_type             text NOT NULL,     -- 'NBA' | 'NFL'
  annual_value              numeric NOT NULL,  -- cap hit, both leagues
  years_remaining           int NOT NULL,
  cap_hold_type             text,              -- NBA: BIRD/NON_BIRD/ROOKIE_SCALE
  no_trade_clause           boolean DEFAULT false,
  guaranteed_remaining      numeric,           -- NFL
  signing_bonus_proration   numeric            -- NFL, drives dead-money math
);

CREATE TABLE draft_picks (
  id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  league_code            text NOT NULL REFERENCES leagues(code),
  season                 int NOT NULL,
  round                  int NOT NULL,
  original_team_id       uuid NOT NULL REFERENCES teams(id),
  current_owner_team_id  uuid NOT NULL REFERENCES teams(id),
  protections            text,
  is_future              boolean NOT NULL DEFAULT true
);
```

## Live rumor wire

```sql
CREATE TABLE rumors (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  league_code         text NOT NULL REFERENCES leagues(code),
  source              text NOT NULL,
  headline            text NOT NULL,
  body                text NOT NULL,
  confidence_score    int NOT NULL,           -- 0-100
  created_at          timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE rumor_affected_players (
  rumor_id   uuid NOT NULL REFERENCES rumors(id) ON DELETE CASCADE,
  player_id  uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  PRIMARY KEY (rumor_id, player_id)
);

CREATE TABLE rumor_affected_teams (
  rumor_id   uuid NOT NULL REFERENCES rumors(id) ON DELETE CASCADE,
  team_id    uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  PRIMARY KEY (rumor_id, team_id)
);
```

In production these tables are fed by a polling/webhook ingestion worker;
clients subscribe over a WebSocket/SSE channel keyed by league for the
"live wire" feel (see `ARCHITECTURE.md`).

## Sandbox system (Module A)

A sandbox never copies the master tables. It stores only the *diff* from
master — the same override pattern the client uses today
(`src/lib/sandboxEngine.ts`), persisted server-side instead of in
`localStorage`.

```sql
CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text UNIQUE NOT NULL,
  display_name  text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE user_sandboxes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name            text NOT NULL,
  description     text,
  league_focus    text[] NOT NULL,            -- league codes this save touches
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- Sparse per-entity overrides. One row per (sandbox, entity) pair that has
-- ever been mutated; absence of a row means "use master as-is."
CREATE TABLE sandbox_player_overrides (
  sandbox_id   uuid NOT NULL REFERENCES user_sandboxes(id) ON DELETE CASCADE,
  player_id    uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  overrides    jsonb NOT NULL,   -- partial Player shape: team_id, health, etc.
  PRIMARY KEY (sandbox_id, player_id)
);

CREATE TABLE sandbox_pick_overrides (
  sandbox_id   uuid NOT NULL REFERENCES user_sandboxes(id) ON DELETE CASCADE,
  pick_id      uuid NOT NULL REFERENCES draft_picks(id) ON DELETE CASCADE,
  overrides    jsonb NOT NULL,   -- partial DraftPick shape: current_owner_team_id
  PRIMARY KEY (sandbox_id, pick_id)
);

CREATE TABLE sandbox_team_overrides (
  sandbox_id   uuid NOT NULL REFERENCES user_sandboxes(id) ON DELETE CASCADE,
  team_id      uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  overrides    jsonb NOT NULL,   -- recomputed rating/cap/needs cached here
  PRIMARY KEY (sandbox_id, team_id)
);

CREATE TABLE sandbox_portal_commits (
  sandbox_id   uuid NOT NULL REFERENCES user_sandboxes(id) ON DELETE CASCADE,
  player_id    uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  team_id      uuid NOT NULL REFERENCES teams(id),
  committed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (sandbox_id, player_id)
);

CREATE TABLE sandbox_applied_rumors (
  sandbox_id   uuid NOT NULL REFERENCES user_sandboxes(id) ON DELETE CASCADE,
  rumor_id     uuid NOT NULL REFERENCES rumors(id) ON DELETE CASCADE,
  applied_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (sandbox_id, rumor_id)
);

CREATE TABLE sandbox_trade_log (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sandbox_id   uuid NOT NULL REFERENCES user_sandboxes(id) ON DELETE CASCADE,
  league_code  text NOT NULL REFERENCES leagues(code),
  sending      jsonb NOT NULL,   -- { [teamId]: { playerIds[], draftPickIds[] } }
  created_at   timestamptz NOT NULL DEFAULT now()
);
```

## Social hub (Module D)

```sql
CREATE TABLE scenario_posts (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sandbox_id      uuid NOT NULL REFERENCES user_sandboxes(id) ON DELETE CASCADE,
  author_id       uuid NOT NULL REFERENCES users(id),
  league_code     text NOT NULL REFERENCES leagues(code),
  title           text NOT NULL,
  summary         text NOT NULL,
  snapshot        jsonb NOT NULL,   -- { tradeOrCommit, teamsInvolved[] }
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE scenario_votes (
  post_id     uuid NOT NULL REFERENCES scenario_posts(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  value       smallint NOT NULL CHECK (value IN (-1, 1)),
  PRIMARY KEY (post_id, user_id)
);

CREATE TABLE scenario_comments (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id      uuid NOT NULL REFERENCES scenario_posts(id) ON DELETE CASCADE,
  parent_id    uuid REFERENCES scenario_comments(id) ON DELETE CASCADE,
  author_id    uuid NOT NULL REFERENCES users(id),
  body         text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE user_prefs (
  user_id              uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  favorite_team_ids    uuid[] NOT NULL DEFAULT '{}',
  favorite_leagues     text[] NOT NULL DEFAULT '{}'
);
```

## Indexing notes

- `players(team_id)`, `draft_picks(current_owner_team_id)` — hot paths for
  roster/asset lookups, both on every trade-machine render.
- `rumors(league_code, created_at DESC)` — feeds the rumor wire's default
  sort.
- `sandbox_*_overrides(sandbox_id)` — every "effective" read fans out from
  one sandbox id; a composite PK on `(sandbox_id, entity_id)` already
  covers this.
- `scenario_posts(league_code, created_at DESC)` and a materialized
  `(upvotes - downvotes)` score column (refreshed on vote) for the social
  feed's ranking.
