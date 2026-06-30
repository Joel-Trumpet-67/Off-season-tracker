import type { ClassYear, DraftPick, HealthStatus, Player, Team } from '@/types'
import { makeRng } from './rng'
import { generateName, AVATAR_COLORS } from './names'
import { positionPoolFor } from './positions'
import { ALL_TEAM_SEEDS, type TeamSeed } from './teams'
import { computeTeamRating, projectWinTotal } from '@/lib/ratings'

const HEALTH_ROLL: HealthStatus[] = [
  'HEALTHY', 'HEALTHY', 'HEALTHY', 'HEALTHY', 'HEALTHY', 'HEALTHY', 'HEALTHY', 'HEALTHY',
  'QUESTIONABLE', 'QUESTIONABLE', 'INJURED_IR', 'SUSPENDED',
]

const CLASS_YEARS: ClassYear[] = ['FR', 'SO', 'JR', 'SR']

function buildNbaContract(rng: ReturnType<typeof makeRng>, overall: number) {
  const base = Math.max(1_200_000, Math.round(((overall - 50) / 49) * 48_000_000))
  return {
    type: 'NBA' as const,
    annualSalary: base + rng.int(-500_000, 1_500_000),
    yearsRemaining: rng.int(1, 5),
    capHoldType: rng.bool(0.15) ? 'ROOKIE_SCALE' as const : rng.bool(0.5) ? 'BIRD' as const : 'NON_BIRD' as const,
    noTradeClause: overall >= 92 && rng.bool(0.3),
  }
}

function buildNflContract(rng: ReturnType<typeof makeRng>, overall: number) {
  const capHit = Math.max(800_000, Math.round(((overall - 50) / 49) * 38_000_000)) + rng.int(-300_000, 900_000)
  const years = rng.int(1, 5)
  const guaranteed = Math.round(capHit * rng.int(10, 60) / 100 * years)
  return {
    type: 'NFL' as const,
    capHit,
    yearsRemaining: years,
    guaranteedRemaining: guaranteed,
    signingBonusProration: Math.round(capHit * 0.18),
  }
}

function buildPlayer(
  team: TeamSeed,
  position: string,
  index: number,
  isCollege: boolean
): Player {
  const rng = makeRng(`${team.id}-player-${position}-${index}`)
  const overall = isCollege ? rng.int(58, 91) : rng.int(62, 97)
  const id = `${team.id}-${position}-${index}`
  const classYear = isCollege ? rng.pick(CLASS_YEARS) : undefined
  const health = rng.pick(HEALTH_ROLL)

  return {
    id,
    name: generateName(rng),
    league: team.league,
    teamId: team.id,
    position,
    overall,
    age: isCollege ? rng.int(18, 23) : rng.int(21, 37),
    classYear,
    isGraduating: isCollege ? classYear === 'SR' && rng.bool(0.85) : undefined,
    health,
    injuryNote: health === 'INJURED_IR' ? rng.pick(['Knee (ACL)', 'Shoulder', 'Achilles', 'Hamstring', 'Foot (Lisfranc)']) : health === 'QUESTIONABLE' ? rng.pick(['Ankle', 'Illness', 'Knee soreness', 'Wrist']) : undefined,
    contract: !isCollege ? (team.league === 'NBA' ? buildNbaContract(rng, overall) : buildNflContract(rng, overall)) : undefined,
    homeState: isCollege ? undefined : undefined,
    imageColor: rng.pick(AVATAR_COLORS),
  }
}

function buildRosterForTeam(team: TeamSeed): Player[] {
  const isCollege = team.league === 'NCAAB' || team.league === 'NCAAF'
  const positions = positionPoolFor(team.league)
  return positions.map((pos, i) => buildPlayer(team, pos, i, isCollege))
}

function buildDraftPicksForTeam(team: TeamSeed): DraftPick[] {
  if (team.league !== 'NBA' && team.league !== 'NFL') return []
  const rng = makeRng(`${team.id}-picks`)
  const picks: DraftPick[] = []
  for (const season of [2027, 2028, 2029, 2030]) {
    for (const round of [1, 2] as const) {
      const protections = round === 1 && rng.bool(0.2) ? rng.pick(['Top-4 protected', 'Top-10 protected', 'Lottery protected']) : undefined
      picks.push({
        id: `${team.id}-pick-${season}-r${round}`,
        league: team.league,
        season,
        round,
        originalTeamId: team.id,
        currentOwnerTeamId: team.id,
        protections,
        isFuture: true,
      })
    }
  }
  return picks
}

function computeRosterNeeds(roster: Player[], league: TeamSeed['league']): string[] {
  const positions = positionPoolFor(league)
  const uniquePositions = [...new Set(positions)]
  return uniquePositions.filter((pos) => {
    const atPos = roster.filter((p) => p.position === pos)
    const graduatingOrGone = atPos.filter((p) => p.isGraduating).length
    const remaining = atPos.length - graduatingOrGone
    return remaining <= Math.max(1, Math.ceil(atPos.length * 0.34))
  })
}

export interface GeneratedWorld {
  teams: Team[]
  players: Player[]
  draftPicks: DraftPick[]
}

export function generateWorld(): GeneratedWorld {
  const allPlayers: Player[] = []
  const allPicks: DraftPick[] = []
  const teams: Team[] = []

  for (const seed of ALL_TEAM_SEEDS) {
    const roster = buildRosterForTeam(seed)
    const picks = buildDraftPicksForTeam(seed)
    allPlayers.push(...roster)
    allPicks.push(...picks)

    const rng = makeRng(`${seed.id}-team-econ`)
    const isCollege = seed.league === 'NCAAB' || seed.league === 'NCAAF'
    const rosterNeeds = isCollege ? computeRosterNeeds(roster, seed.league) : undefined

    let team: Team = {
      ...seed,
      wins: 0,
      losses: 0,
      projectedWins: 0,
      rating: 50,
      rosterNeeds,
    }

    if (seed.league === 'NBA') {
      const capTotal = roster.reduce((s, p) => s + (p.contract?.type === 'NBA' ? p.contract.annualSalary : 0), 0)
      team.capTotal = capTotal
      team.capSpace = Math.max(-15_000_000, 140_000_000 - capTotal)
      team.luxuryTaxLine = 170_000_000
      team.apron = 178_000_000
    } else if (seed.league === 'NFL') {
      const capTotal = roster.reduce((s, p) => s + (p.contract?.type === 'NFL' ? p.contract.capHit : 0), 0)
      team.capTotal = capTotal
      team.capSpace = Math.max(-10_000_000, 255_000_000 - capTotal)
      team.deadMoney = rng.int(0, 9_000_000)
    }

    const rating = computeTeamRating(team, roster)
    const { wins, losses } = projectWinTotal(rating, seed.league)
    team.rating = rating
    team.projectedWins = wins
    team.losses = losses
    team.wins = 0

    teams.push(team)
  }

  return { teams, players: allPlayers, draftPicks: allPicks }
}
