import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useEffectiveTeams } from '@/hooks/useSandboxData'
import { useActiveSandbox, useSandboxStore } from '@/store/sandboxStore'
import { validateTrade } from '@/lib/sandboxEngine'
import { TeamPanel } from '@/components/trade-machine/TeamPanel'
import { TeamSelector } from '@/components/trade-machine/TeamSelector'
import { TradeStatusBar } from '@/components/trade-machine/TradeStatusBar'
import { classNames } from '@/lib/format'
import type { LeagueCode, TradeAssetMove } from '@/types'

const PRO_LEAGUES: LeagueCode[] = ['NBA', 'NFL']

export function TradeMachinePage() {
  const [params] = useSearchParams()
  const [league, setLeague] = useState<LeagueCode>((params.get('league') as LeagueCode) ?? 'NBA')
  const allTeams = useEffectiveTeams(league)
  const sandbox = useActiveSandbox()
  const runTrade = useSandboxStore((s) => s.runTrade)

  const [teamIds, setTeamIds] = useState<string[]>(() => {
    const initial = params.get('team')
    return initial ? [initial] : []
  })
  const [sending, setSending] = useState<Record<string, TradeAssetMove>>({})

  useEffect(() => {
    setTeamIds((ids) => ids.filter((id) => allTeams.some((t) => t.id === id)))
  }, [league]) // eslint-disable-line react-hooks/exhaustive-deps

  function addTeam(id: string) {
    setTeamIds((ids) => [...ids, id])
    setSending((s) => ({ ...s, [id]: { playerIds: [], draftPickIds: [] } }))
  }

  function removeTeam(id: string) {
    setTeamIds((ids) => ids.filter((t) => t !== id))
    setSending((s) => {
      const next = { ...s }
      delete next[id]
      return next
    })
  }

  function toggleAsset(teamId: string, kind: 'player' | 'pick', id: string) {
    setSending((s) => {
      const current = s[teamId] ?? { playerIds: [], draftPickIds: [] }
      const key = kind === 'player' ? 'playerIds' : 'draftPickIds'
      const has = current[key].includes(id)
      return {
        ...s,
        [teamId]: { ...current, [key]: has ? current[key].filter((x) => x !== id) : [...current[key], id] },
      }
    })
  }

  function reset() {
    setTeamIds([])
    setSending({})
  }

  const result = useMemo(() => validateTrade(sandbox.state, league, sending), [sandbox.state, league, sending])

  // Preview routing: who's "receiving" what, mirroring the round-robin logic in executeTrade.
  const incomingByTeam = useMemo(() => {
    const map: Record<string, { players: string[]; picks: string[] }> = {}
    teamIds.forEach((id) => (map[id] = { players: [], picks: [] }))
    for (const fromTeam of teamIds) {
      const assets = sending[fromTeam]
      if (!assets) continue
      const destinations = teamIds.filter((id) => id !== fromTeam)
      if (destinations.length === 0) continue
      assets.playerIds.forEach((pid, i) => map[destinations[i % destinations.length]]?.players.push(pid))
      assets.draftPickIds.forEach((pid, i) => map[destinations[i % destinations.length]]?.picks.push(pid))
    }
    return map
  }, [sending, teamIds])

  function execute() {
    if (result.status !== 'SUCCESSFUL') return
    runTrade(sandbox.id, league, sending)
    reset()
  }

  return (
    <div className="mx-auto max-w-7xl space-y-4 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Trade Machine</h1>
          <p className="text-sm text-slate-500">Multi-team trades with live CBA / cap validation, isolated to {sandbox.name}.</p>
        </div>
        <div className="flex gap-2">
          {PRO_LEAGUES.map((l) => (
            <button
              key={l}
              onClick={() => { setLeague(l); reset() }}
              className={classNames(
                'rounded-lg border px-4 py-2 text-sm font-semibold',
                league === l ? 'border-neon-blue/50 bg-neon-blue/10 text-neon-blue' : 'border-base-border text-slate-400'
              )}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {teamIds.map((id) => {
          const team = allTeams.find((t) => t.id === id)
          if (!team) return null
          return (
            <TeamPanel
              key={id}
              team={team}
              assets={sending[id] ?? { playerIds: [], draftPickIds: [] }}
              onToggleAsset={(kind, assetId) => toggleAsset(id, kind, assetId)}
              incomingPlayerIds={incomingByTeam[id]?.players ?? []}
              incomingPickIds={incomingByTeam[id]?.picks ?? []}
              onRemove={() => removeTeam(id)}
            />
          )
        })}
        {teamIds.length < 4 && <TeamSelector teams={allTeams} excludeIds={teamIds} onAdd={addTeam} />}
      </div>

      <TradeStatusBar result={result} onExecute={execute} onReset={reset} canExecute={result.status === 'SUCCESSFUL'} />
    </div>
  )
}
