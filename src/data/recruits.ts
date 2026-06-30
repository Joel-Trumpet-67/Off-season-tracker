import type { LeagueCode, Player, PortalOrRecruitEntry, RecruitTier } from '@/types'
import { makeRng } from './rng'
import { generateName, AVATAR_COLORS, US_STATES } from './names'
import { POSITION_DISTRIBUTION } from './positions'

const TIERS: RecruitTier[] = ['ELITE', 'BLUE_CHIP', 'BLUE_CHIP', 'SOLID', 'SOLID', 'SOLID', 'SLEEPER', 'SLEEPER']

function buildTarget(
  league: LeagueCode,
  source: 'HIGH_SCHOOL' | 'TRANSFER_PORTAL',
  index: number
): Player {
  const rng = makeRng(`${league}-${source}-target-${index}`)
  const positions = Object.keys(POSITION_DISTRIBUTION[league])
  const tier = rng.pick(TIERS)
  const overallBase = tier === 'ELITE' ? 88 : tier === 'BLUE_CHIP' ? 80 : tier === 'SOLID' ? 70 : 60
  return {
    id: `${league}-${source.toLowerCase()}-${index}`,
    name: generateName(rng),
    league,
    teamId: null,
    position: rng.pick(positions),
    overall: overallBase + rng.int(-4, 6),
    age: source === 'HIGH_SCHOOL' ? rng.int(17, 18) : rng.int(19, 22),
    classYear: source === 'HIGH_SCHOOL' ? 'FR' : rng.pick(['SO', 'JR', 'SR'] as const),
    health: 'HEALTHY',
    recruitTier: tier,
    nationalRank: 0, // assigned after sort
    highSchoolOrPortal: source,
    homeState: rng.pick(US_STATES),
    imageColor: rng.pick(AVATAR_COLORS),
  }
}

export interface TargetPool {
  players: Player[]
  entries: PortalOrRecruitEntry[]
}

export function generateTargetPool(league: LeagueCode): TargetPool {
  const hs = Array.from({ length: 30 }, (_, i) => buildTarget(league, 'HIGH_SCHOOL', i))
  const portal = Array.from({ length: 24 }, (_, i) => buildTarget(league, 'TRANSFER_PORTAL', i))
  const all = [...hs, ...portal].sort((a, b) => b.overall - a.overall)
  all.forEach((p, i) => { p.nationalRank = i + 1 })

  const entries: PortalOrRecruitEntry[] = all.map((p, i) => {
    const rng = makeRng(`${league}-entry-${i}`)
    return {
      playerId: p.id,
      enteredAt: new Date(Date.now() - rng.int(0, 30) * 86400000).toISOString(),
      interestedTeamIds: [],
      committedTeamId: null,
    }
  })

  return { players: all, entries }
}
