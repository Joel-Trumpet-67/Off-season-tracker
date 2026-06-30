# Algorithms

## Team rating

`computeTeamRating(team, roster)` in `src/lib/ratings.ts`.

1. Sort the roster by `overall` descending.
2. Take the top N players, where N is league-specific (the size of a
   meaningful "impact" rotation, not the full roster):

   | League | Top N |
   |---|---|
   | NBA | 8 |
   | NFL | 22 |
   | NCAAB | 8 |
   | NCAAF | 22 |

3. Apply a linear weight decay across that top-N slice — the best player
   counts most, the Nth counts least — so a star-heavy roster outscores a
   flat one of the same average talent.
4. Multiply each player's weighted contribution by a health multiplier:

   | Status | Multiplier |
   |---|---|
   | HEALTHY | 1.00 |
   | QUESTIONABLE | 0.85 |
   | INJURED_IR / OUT | 0.15 |
   | SUSPENDED | 0.00 |

5. Sum and normalize to a 0-100 scale.

This keeps the rating responsive to the exact kind of moves the app lets
users make — trading away a starter, having a player go down with an
injury — without needing a full play-by-play simulation.

## Win projection

`projectWinTotal(rating, league, leagueAvgRating = 75)` in
`src/lib/ratings.ts`.

A team's win percentage is modeled as a logistic function of its rating
delta from the league average:

```
winPct = 1 / (1 + e^(-delta / 12))
delta  = teamRating - leagueAvgRating
wins   = round(winPct * leagueGameCount)
```

`leagueGameCount` is 82 (NBA), 17 (NFL), 31 (NCAAB), 12 (NCAAF). The
logistic curve is deliberately soft (divisor 12, not lower) — a 10-point
rating edge should be a clear favorite, not a near-certainty, so single
trades don't swing a projected record from 8-9 to 16-1.

`recomputeTeamProjection(team, roster)` chains both steps and is called
after every mutation that can change a roster: trade execution, rumor
"Simulate This" toggle, portal commit.

## NBA trade validation

`validateNbaTrade(team, outgoing, incoming)` in `src/lib/nbaCap.ts`.

- **Salary matching** uses a sliding tolerance band keyed to the outgoing
  salary tier (the rule the real CBA uses: smaller outgoing salaries get
  proportionally more matching headroom, larger ones get a flatter band) —
  `matchTolerance()` returns the max inbound salary a given outgoing salary
  can legally bring back.
- **Apron restrictions**: teams already over the second apron
  ($189M) are flagged as unable to aggregate outgoing salaries or to take
  back more salary than they send out, mirroring the second-apron trade
  restrictions introduced in the current CBA.
- **No-trade clauses**: a `noTradeClause: true` contract flag blocks the
  trade outright with an explicit message naming the player.

Each check appends a `TradeValidationMessage` (`OK` / `WARN` / `FAIL`)
rather than short-circuiting, so the UI can show every reason a trade
doesn't work at once instead of one error at a time.

## NFL trade validation

`validateNflTrade(team, outgoing, incoming)` in `src/lib/nflCap.ts`.

- **Dead money**: `calculateDeadMoney(player) = signingBonusProration *
  yearsRemaining`. Trading a player accelerates all remaining prorated
  bonus onto the current cap as dead money — this is computed per outgoing
  player and summed against the team's current cap space.
- **Cap space check**: a trade fails if a team's post-trade cap space
  (existing space, minus incoming cap hits, minus newly accelerated dead
  money, plus outgoing cap hits leaving) goes negative.

## College Match Score

`computeMatchScore(team, player)` in `src/lib/matchScore.ts`, used by
`rankTargetsForTeam` to sort the Target Board.

1. Start from a tier baseline keyed to the recruit's tier:
   `ELITE 90, BLUE_CHIP 75, SOLID 55, SLEEPER 35`.
2. Apply a **prestige-fit** adjustment: the closer the team's prestige
   score is to the tier baseline, the smaller the adjustment; teams well
   above a recruit's tier baseline (a blue-blood chasing a SOLID-tier
   recruit) get a bonus for being a "down-the-board lock," while teams well
   below get a penalty for being a reach.
3. **+22** if the recruit's position is in the team's `rosterNeeds` (filled
   by `computeRosterNeeds()` flagging positions where ≥34% of the existing
   roster is graduating).
4. **+5** if the recruit's `homeState` matches the team's state (a simple
   geography boost).
5. Clamp to `[0, 100]`.

> Tuning note: very high-prestige programs (e.g. a 95-prestige team facing
> a SOLID/SLEEPER-tier recruit) currently clamp to 100 often, since the
> prestige-fit bonus alone can exceed the ceiling. This is acceptable for
> "this is an easy yes" signaling but reduces score spread at the top of
> the board — a candidate follow-up is softening the prestige-fit term
> (e.g. logarithmic instead of linear) so blue-bloods' boards still
> differentiate among their top-rated commits.

## Trade execution routing

`executeTrade` / the Trade Machine's incoming-asset preview
(`TradeMachinePage.tsx`) use round-robin distribution: for a trade with
teams `[A, B, C]`, A's outgoing assets are distributed to `[B, C]` in
order, B's to `[A, C]`, and so on, wrapping with `i % destinations.length`.
This generalizes the 2-team "I give you my assets, you give me yours" case
to N teams without needing the user to manually pair every asset with a
specific recipient.
