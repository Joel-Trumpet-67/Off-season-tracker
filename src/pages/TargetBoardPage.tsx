import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { GraduationCap, Users } from 'lucide-react'
import { useEffectiveTeams, useEffectiveTeam, useEffectiveRoster } from '@/hooks/useSandboxData'
import { useActiveSandbox, useSandboxStore } from '@/store/sandboxStore'
import { MASTER_TARGET_PLAYERS } from '@/data/master'
import { CONFERENCES } from '@/data/conferences'
import { rankTargetsForTeam } from '@/lib/matchScore'
import { TargetRow } from '@/components/portal/TargetRow'
import { ConferenceStandings } from '@/components/portal/ConferenceStandings'
import { classNames } from '@/lib/format'
import type { LeagueCode } from '@/types'

const COLLEGE_LEAGUES: LeagueCode[] = ['NCAAB', 'NCAAF']

export function TargetBoardPage() {
  const [params] = useSearchParams()
  const [league, setLeague] = useState<LeagueCode>((params.get('league') as LeagueCode) ?? 'NCAAF')
  const teams = useEffectiveTeams(league)
  const [teamId, setTeamId] = useState<string>(params.get('team') ?? teams[0]?.id)
  const team = useEffectiveTeam(teamId) ?? teams[0]
  const roster = useEffectiveRoster(team?.id)
  const [tab, setTab] = useState<'PORTAL' | 'HS'>('PORTAL')

  useEffect(() => {
    if (!teams.some((t) => t.id === teamId)) setTeamId(teams[0]?.id)
  }, [league, teams]) // eslint-disable-line react-hooks/exhaustive-deps

  const sandbox = useActiveSandbox()
  const commitRecruit = useSandboxStore((s) => s.commitRecruit)

  const targets = useMemo(
    () => MASTER_TARGET_PLAYERS.filter((p) => p.league === league && p.highSchoolOrPortal === (tab === 'PORTAL' ? 'TRANSFER_PORTAL' : 'HIGH_SCHOOL')),
    [league, tab]
  )

  const ranked = useMemo(() => (team ? rankTargetsForTeam(team, targets) : []), [team, targets])

  const graduatingSeniors = roster.filter((p) => p.isGraduating)
  const conferences = CONFERENCES.filter((c) => c.league === league)

  return (
    <div className="mx-auto max-w-7xl space-y-4 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Target Board</h1>
          <p className="text-sm text-slate-500">Portal &amp; recruiting, scored against {team?.city} {team?.name}'s prestige and roster needs.</p>
        </div>
        <div className="flex gap-2">
          {COLLEGE_LEAGUES.map((l) => (
            <button
              key={l}
              onClick={() => setLeague(l)}
              className={classNames('rounded-lg border px-4 py-2 text-sm font-semibold', league === l ? 'border-neon-orange/50 bg-neon-orange/10 text-neon-orange' : 'border-base-border text-slate-400')}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500">Managing:</span>
        <select
          value={team?.id}
          onChange={(e) => setTeamId(e.target.value)}
          className="rounded-lg border border-base-border bg-base-card2 px-3 py-1.5 text-sm text-slate-200 outline-none"
        >
          {teams.map((t) => (
            <option key={t.id} value={t.id}>{t.city} {t.name}</option>
          ))}
        </select>
      </div>

      {graduatingSeniors.length > 0 && (
        <div className="panel flex flex-wrap items-center gap-2 border-neon-orange/30 p-3 text-sm">
          <GraduationCap size={16} className="text-neon-orange" />
          <span className="text-slate-300">{graduatingSeniors.length} seniors graduating, opening gaps at:</span>
          {[...new Set(graduatingSeniors.map((p) => p.position))].map((pos) => (
            <span key={pos} className="rounded bg-neon-orange/10 px-2 py-0.5 text-xs font-semibold text-neon-orange">{pos}</span>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-3 flex gap-2">
            <button
              onClick={() => setTab('PORTAL')}
              className={classNames('rounded-lg border px-4 py-2 text-sm font-semibold', tab === 'PORTAL' ? 'border-neon-blue/50 bg-neon-blue/10 text-neon-blue' : 'border-base-border text-slate-400')}
            >
              Transfer Portal
            </button>
            <button
              onClick={() => setTab('HS')}
              className={classNames('rounded-lg border px-4 py-2 text-sm font-semibold', tab === 'HS' ? 'border-neon-blue/50 bg-neon-blue/10 text-neon-blue' : 'border-base-border text-slate-400')}
            >
              High School Recruits
            </button>
          </div>

          <div className="space-y-2">
            {ranked.map(({ player, score }) => (
              <TargetRow
                key={player.id}
                player={player}
                team={team}
                committedTeamId={sandbox.state.portalCommits[player.id]}
                isNeed={(team?.rosterNeeds ?? []).includes(player.position)}
                onCommit={() => team && commitRecruit(sandbox.id, player.id, team.id)}
              />
            ))}
            {ranked.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No targets in this pool.</p>}
          </div>
        </div>

        <div className="space-y-4">
          <div className="panel p-4">
            <div className="mb-2 flex items-center gap-2">
              <Users size={15} className="text-neon-blue" />
              <h3 className="font-display text-sm font-semibold text-white">Roster Needs</h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(team?.rosterNeeds ?? []).length === 0 && <span className="text-xs text-slate-500">No urgent needs.</span>}
              {(team?.rosterNeeds ?? []).map((pos) => (
                <span key={pos} className="rounded bg-neon-orange/10 px-2 py-1 text-xs font-semibold text-neon-orange">{pos}</span>
              ))}
            </div>
          </div>
          {conferences.map((c) => (
            <ConferenceStandings key={c.id} name={`${c.name} Standings`} teams={teams.filter((t) => c.teamIds.includes(t.id))} />
          ))}
        </div>
      </div>
    </div>
  )
}
