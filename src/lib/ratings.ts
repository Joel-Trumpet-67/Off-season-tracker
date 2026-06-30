import type { Player, Team } from '@/types'

// ---------------------------------------------------------------------------
// Algorithm: Team Rating & Win Projection
// Full write-up lives in docs/ALGORITHMS.md — this is the implementation.
// ---------------------------------------------------------------------------

const TOP_N_BY_LEAGUE: Record<string, number> = {
  NBA: 8,
  NFL: 22,
  NCAAB: 8,
  NCAAF: 22,
}

const LEAGUE_GAMES: Record<string, number> = {
  NBA: 82,
  NFL: 17,
  NCAAB: 31,
  NCAAF: 12,
}

/**
 * Team rating = average overall of the top-N rotation players (weighted by
 * depth-chart slot so a team's best players matter most), then nudged by
 * health: injured/suspended starters drag the rating down.
 */
export function computeTeamRating(team: Team, roster: Player[]): number {
  const healthy = roster.filter((p) => p.teamId === team.id)
  if (healthy.length === 0) return 50

  const topN = TOP_N_BY_LEAGUE[team.league] ?? 10
  const sorted = [...healthy].sort((a, b) => b.overall - a.overall).slice(0, topN)

  let weightedSum = 0
  let weightTotal = 0
  sorted.forEach((p, idx) => {
    // Linear decay: starter (idx 0) weighted ~2x bench depth (idx topN-1)
    const weight = 1 + (1 - idx / Math.max(1, topN - 1))
    const healthMultiplier =
      p.health === 'HEALTHY'
        ? 1
        : p.health === 'QUESTIONABLE'
        ? 0.85
        : p.health === 'INJURED_IR' || p.health === 'OUT'
        ? 0.15
        : p.health === 'SUSPENDED'
        ? 0
        : 1
    weightedSum += p.overall * healthMultiplier * weight
    weightTotal += weight
  })

  const raw = weightedSum / weightTotal
  return Math.round(Math.min(99, Math.max(1, raw)))
}

/**
 * Win total projection via a logistic curve centered on league-average
 * rating (defaults to 75). Each rating point above/below average shifts
 * expected win% — steeper in the middle of the curve, flattening at the
 * extremes so a 99-rated team doesn't sweep an 82-game slate 82-0.
 */
export function projectWinTotal(
  teamRating: number,
  league: string,
  leagueAverageRating = 75
): { wins: number; losses: number; winPct: number } {
  const games = LEAGUE_GAMES[league] ?? 16
  const delta = teamRating - leagueAverageRating
  // Logistic squashes delta (~ -40..+40) into a 0..1 win probability.
  const winPct = 1 / (1 + Math.exp(-delta / 12))
  const wins = Math.round(winPct * games)
  return { wins, losses: games - wins, winPct: Math.round(winPct * 1000) / 10 }
}

/** Recomputes rating + projected wins for a team given its current roster. */
export function recomputeTeamProjection(team: Team, roster: Player[]) {
  const rating = computeTeamRating(team, roster)
  const { wins, losses } = projectWinTotal(rating, team.league)
  return { rating, projectedWins: wins, projectedLosses: losses }
}
