import type { Player, Team } from '@/types'

// ---------------------------------------------------------------------------
// College Match Score (0-100): how well a recruit/portal target fits a team.
// Components:
//   1. Prestige Fit   — Team Prestige (1-99) vs Player Tier expectation
//   2. Roster Need     — big boost if the player's position is on the team's
//                         needs list (often created by graduating seniors)
//   3. Geography       — small bump for in-state/regional ties
// ---------------------------------------------------------------------------

const TIER_BASELINE_PRESTIGE: Record<NonNullable<Player['recruitTier']>, number> = {
  ELITE: 90,
  BLUE_CHIP: 75,
  SOLID: 55,
  SLEEPER: 35,
}

export function computeMatchScore(team: Team, player: Player): number {
  const tier = player.recruitTier ?? 'SOLID'
  const expectedPrestige = TIER_BASELINE_PRESTIGE[tier]
  const teamPrestige = team.prestige ?? 50

  // Prestige fit: closer team prestige to the tier's expected baseline = better fit.
  // Elite recruits want elite programs; sleepers fit anywhere (small penalty only when far below).
  const prestigeDelta = teamPrestige - expectedPrestige
  let prestigeFit: number
  if (prestigeDelta >= 0) {
    // Team is at/above the tier's expected prestige — strong fit, diminishing bonus for huge overqualification.
    prestigeFit = 70 + Math.min(20, prestigeDelta * 0.6)
  } else {
    // Team is below the expected prestige tier — fit drops off the further below they are.
    prestigeFit = Math.max(20, 70 + prestigeDelta * 1.4)
  }

  // Roster need: large boost if this position is explicitly thin (often from graduation gaps).
  const needBoost = (team.rosterNeeds ?? []).includes(player.position) ? 22 : 0

  // Geography: modest regional affinity bump.
  const geoBoost = player.homeState && team.id.toLowerCase().includes(player.homeState.toLowerCase()) ? 5 : 0

  const score = prestigeFit + needBoost + geoBoost
  return Math.round(Math.min(100, Math.max(0, score)))
}

export function rankTargetsForTeam(team: Team, players: Player[]) {
  return [...players]
    .map((p) => ({ player: p, score: computeMatchScore(team, p) }))
    .sort((a, b) => b.score - a.score)
}
