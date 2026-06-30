import type { LeagueCode, Player, PortalOrRecruitEntry } from '@/types'
import { generateWorld } from './generateRosters'
import { generateTargetPool } from './recruits'
import { generateRumors } from './rumors'
import { LEAGUES } from './leagues'
import { CONFERENCES } from './conferences'

// ---------------------------------------------------------------------------
// The "Master Roster Sync" template (Module A): a single, read-only,
// deterministically-generated baseline that every new Sandbox is seeded
// from. Nothing in this module is ever mutated at runtime — sandboxes only
// ever copy out of it.
// ---------------------------------------------------------------------------

const world = generateWorld()
const collegeTargets: Record<string, ReturnType<typeof generateTargetPool>> = {
  NCAAB: generateTargetPool('NCAAB'),
  NCAAF: generateTargetPool('NCAAF'),
}

export const MASTER_LEAGUES = LEAGUES
export const MASTER_CONFERENCES = CONFERENCES
export const MASTER_TEAMS = world.teams
export const MASTER_DRAFT_PICKS = world.draftPicks

export const MASTER_TARGET_PLAYERS: Player[] = [
  ...collegeTargets.NCAAB.players,
  ...collegeTargets.NCAAF.players,
]
export const MASTER_TARGET_ENTRIES: PortalOrRecruitEntry[] = [
  ...collegeTargets.NCAAB.entries,
  ...collegeTargets.NCAAF.entries,
]

export const MASTER_PLAYERS: Player[] = [...world.players, ...MASTER_TARGET_PLAYERS]

export const MASTER_RUMORS = generateRumors(world.teams, world.players, 18)

export const masterPlayerById = (id: string) => MASTER_PLAYERS.find((p) => p.id === id)
export const masterTeamById = (id: string) => MASTER_TEAMS.find((t) => t.id === id)
export const masterTeamsByLeague = (league: LeagueCode) => MASTER_TEAMS.filter((t) => t.league === league)
export const masterRosterForTeam = (teamId: string) => MASTER_PLAYERS.filter((p) => p.teamId === teamId)
