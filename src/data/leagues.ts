import type { League } from '@/types'

export const LEAGUES: League[] = [
  { code: 'NBA', kind: 'PRO', name: 'National Basketball Association', accent: 'neon-blue', rosterSize: 15, capLabel: 'Salary Cap' },
  { code: 'NFL', kind: 'PRO', name: 'National Football League', accent: 'neon-green', rosterSize: 53, capLabel: 'Cap Space' },
  { code: 'NCAAB', kind: 'COLLEGE', name: 'College Basketball', accent: 'neon-orange', rosterSize: 13, capLabel: 'Roster Spots' },
  { code: 'NCAAF', kind: 'COLLEGE', name: 'College Football', accent: 'neon-orange', rosterSize: 60, capLabel: 'Roster Spots' },
]

export const leagueByCode = (code: string) => LEAGUES.find((l) => l.code === code)!
