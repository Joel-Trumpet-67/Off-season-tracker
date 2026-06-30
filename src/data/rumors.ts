import type { Player, RumorEvent, Team } from '@/types'
import { makeRng } from './rng'

const SOURCES = ['Adrian W.', 'Shams C.', 'Pete T.', 'Field Yates', 'Jeff Goodman', 'Pete Nakos', 'The Athletic Desk', 'Bleacher Insider']

const TEMPLATES: Array<{ kind: string; headline: (p: Player, fromTeam: Team, toTeam: Team) => string; body: (p: Player, fromTeam: Team, toTeam: Team) => string }> = [
  {
    kind: 'trade',
    headline: (p, from, to) => `${from.abbreviation} engaging ${to.abbreviation} on ${p.name} trade framework`,
    body: (p, from, to) => `Sources say ${from.city} ${from.name} have opened exploratory talks with the ${to.city} ${to.name} centered on ${p.name}. Nothing imminent, but both sides are believed to be motivated.`,
  },
  {
    kind: 'free-agency',
    headline: (p, from, to) => `${p.name} drawing interest from ${to.abbreviation} in free agency`,
    body: (p, from, to) => `${p.name}, currently on an expiring deal with ${from.city}, is expected to test the market — and the ${to.name} are seen as a serious suitor.`,
  },
  {
    kind: 'portal',
    headline: (p, _from, to) => `${p.name} drawing portal interest from ${to.name}`,
    body: (p, _from, to) => `${p.name} has entered the transfer portal and ${to.city} is reportedly among the early frontrunners pursuing a commitment.`,
  },
  {
    kind: 'injury',
    headline: (p, from) => `${p.name} (${from.abbreviation}) considered week-to-week`,
    body: (p, from) => `${from.city} ${from.name} are monitoring ${p.name}'s status closely; team sources describe the issue as manageable but worth tracking into the offseason program.`,
  },
]

export function generateRumors(teams: Team[], players: Player[], count = 18): RumorEvent[] {
  const rumors: RumorEvent[] = []
  const rosteredPlayers = players.filter((p) => p.teamId)

  for (let i = 0; i < count; i++) {
    const rng = makeRng(`rumor-${i}`)
    const player = rng.pick(rosteredPlayers)
    const sameLeagueTeams = teams.filter((t) => t.league === player.league && t.id !== player.teamId)
    const toTeam = rng.pick(sameLeagueTeams)
    const fromTeam = teams.find((t) => t.id === player.teamId)!
    const template = rng.pick(TEMPLATES)
    const isCollege = player.league === 'NCAAB' || player.league === 'NCAAF'
    const pickedTemplate = isCollege && template.kind === 'free-agency'
      ? TEMPLATES.find((t) => t.kind === 'portal')!
      : !isCollege && template.kind === 'portal'
      ? TEMPLATES.find((t) => t.kind === 'trade')!
      : template

    const hoursAgo = rng.int(0, 96)
    rumors.push({
      id: `rumor-${i}`,
      source: rng.pick(SOURCES),
      timestamp: new Date(Date.now() - hoursAgo * 3600_000).toISOString(),
      league: player.league,
      headline: pickedTemplate.headline(player, fromTeam, toTeam),
      body: pickedTemplate.body(player, fromTeam, toTeam),
      affectedPlayerIds: [player.id],
      affectedTeamIds: [fromTeam.id, toTeam.id],
      confidenceScore: rng.int(35, 95),
    })
  }

  return rumors.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}
