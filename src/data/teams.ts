import type { Team } from '@/types'

// Team metadata only — rosters, cap figures, and ratings are filled in by
// the generator in generateRosters.ts. Franchise/program names are public
// facts; all players attached to them are fictional mock data.

type TeamSeed = Omit<
  Team,
  'capSpace' | 'capTotal' | 'luxuryTaxLine' | 'apron' | 'deadMoney' | 'rosterNeeds' | 'wins' | 'losses' | 'projectedWins' | 'rating'
>

export const NBA_TEAMS: TeamSeed[] = [
  { id: 'nba-bos', league: 'NBA', city: 'Boston', name: 'Celtics', abbreviation: 'BOS', accent: 'neon-blue' },
  { id: 'nba-lal', league: 'NBA', city: 'Los Angeles', name: 'Lakers', abbreviation: 'LAL', accent: 'neon-blue' },
  { id: 'nba-gsw', league: 'NBA', city: 'Golden State', name: 'Warriors', abbreviation: 'GSW', accent: 'neon-blue' },
  { id: 'nba-mia', league: 'NBA', city: 'Miami', name: 'Heat', abbreviation: 'MIA', accent: 'neon-blue' },
  { id: 'nba-den', league: 'NBA', city: 'Denver', name: 'Nuggets', abbreviation: 'DEN', accent: 'neon-blue' },
  { id: 'nba-mil', league: 'NBA', city: 'Milwaukee', name: 'Bucks', abbreviation: 'MIL', accent: 'neon-blue' },
]

export const NFL_TEAMS: TeamSeed[] = [
  { id: 'nfl-kc', league: 'NFL', city: 'Kansas City', name: 'Chiefs', abbreviation: 'KC', accent: 'neon-green' },
  { id: 'nfl-phi', league: 'NFL', city: 'Philadelphia', name: 'Eagles', abbreviation: 'PHI', accent: 'neon-green' },
  { id: 'nfl-dal', league: 'NFL', city: 'Dallas', name: 'Cowboys', abbreviation: 'DAL', accent: 'neon-green' },
  { id: 'nfl-sf', league: 'NFL', city: 'San Francisco', name: '49ers', abbreviation: 'SF', accent: 'neon-green' },
  { id: 'nfl-buf', league: 'NFL', city: 'Buffalo', name: 'Bills', abbreviation: 'BUF', accent: 'neon-green' },
  { id: 'nfl-det', league: 'NFL', city: 'Detroit', name: 'Lions', abbreviation: 'DET', accent: 'neon-green' },
]

export const NCAAB_TEAMS: TeamSeed[] = [
  { id: 'ncaab-uky', league: 'NCAAB', city: 'Lexington', name: 'Kentucky Wildcats', abbreviation: 'UK', accent: 'neon-orange', conferenceId: 'sec-bb', prestige: 92 },
  { id: 'ncaab-bama', league: 'NCAAB', city: 'Tuscaloosa', name: 'Alabama Crimson Tide', abbreviation: 'ALA', accent: 'neon-orange', conferenceId: 'sec-bb', prestige: 80 },
  { id: 'ncaab-tenn', league: 'NCAAB', city: 'Knoxville', name: 'Tennessee Volunteers', abbreviation: 'TENN', accent: 'neon-orange', conferenceId: 'sec-bb', prestige: 84 },
  { id: 'ncaab-pur', league: 'NCAAB', city: 'West Lafayette', name: 'Purdue Boilermakers', abbreviation: 'PUR', accent: 'neon-orange', conferenceId: 'b10-bb', prestige: 88 },
  { id: 'ncaab-msu', league: 'NCAAB', city: 'East Lansing', name: 'Michigan State Spartans', abbreviation: 'MSU', accent: 'neon-orange', conferenceId: 'b10-bb', prestige: 83 },
  { id: 'ncaab-ill', league: 'NCAAB', city: 'Champaign', name: 'Illinois Fighting Illini', abbreviation: 'ILL', accent: 'neon-orange', conferenceId: 'b10-bb', prestige: 78 },
]

export const NCAAF_TEAMS: TeamSeed[] = [
  { id: 'ncaaf-uga', league: 'NCAAF', city: 'Athens', name: 'Georgia Bulldogs', abbreviation: 'UGA', accent: 'neon-orange', conferenceId: 'sec-fb', prestige: 95 },
  { id: 'ncaaf-lsu', league: 'NCAAF', city: 'Baton Rouge', name: 'LSU Tigers', abbreviation: 'LSU', accent: 'neon-orange', conferenceId: 'sec-fb', prestige: 87 },
  { id: 'ncaaf-tex', league: 'NCAAF', city: 'Austin', name: 'Texas Longhorns', abbreviation: 'TEX', accent: 'neon-orange', conferenceId: 'sec-fb', prestige: 89 },
  { id: 'ncaaf-osu', league: 'NCAAF', city: 'Columbus', name: 'Ohio State Buckeyes', abbreviation: 'OSU', accent: 'neon-orange', conferenceId: 'b10-fb', prestige: 93 },
  { id: 'ncaaf-mich', league: 'NCAAF', city: 'Ann Arbor', name: 'Michigan Wolverines', abbreviation: 'MICH', accent: 'neon-orange', conferenceId: 'b10-fb', prestige: 90 },
  { id: 'ncaaf-ore', league: 'NCAAF', city: 'Eugene', name: 'Oregon Ducks', abbreviation: 'ORE', accent: 'neon-orange', conferenceId: 'b10-fb', prestige: 85 },
]

export const ALL_TEAM_SEEDS: TeamSeed[] = [...NBA_TEAMS, ...NFL_TEAMS, ...NCAAB_TEAMS, ...NCAAF_TEAMS]

export type { TeamSeed }
