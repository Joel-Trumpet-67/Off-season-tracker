import type { LeagueCode } from '@/types'

// Position -> count per full roster, by league. Drives both roster
// generation and "roster needs" detection when a position runs thin.

export const POSITION_DISTRIBUTION: Record<LeagueCode, Record<string, number>> = {
  NBA: { PG: 3, SG: 3, SF: 3, PF: 3, C: 3 }, // 15
  NFL: {
    QB: 3, RB: 4, FB: 1, WR: 6, TE: 3,
    LT: 2, LG: 2, C: 2, RG: 2, RT: 2,
    EDGE: 4, DT: 4, LB: 6, CB: 5, S: 4, K: 1, P: 1, LS: 1,
  }, // 53
  NCAAB: { PG: 3, SG: 3, SF: 2, PF: 3, C: 2 }, // 13
  NCAAF: {
    QB: 3, RB: 5, WR: 8, TE: 4, OL: 10,
    EDGE: 5, DT: 5, LB: 7, CB: 6, S: 5, K: 1, P: 1,
  }, // 60
}

export function positionPoolFor(league: LeagueCode): string[] {
  const dist = POSITION_DISTRIBUTION[league]
  const pool: string[] = []
  for (const [pos, count] of Object.entries(dist)) {
    for (let i = 0; i < count; i++) pool.push(pos)
  }
  return pool
}
