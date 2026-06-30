import { useMemo } from 'react'
import { useActiveSandbox } from '@/store/sandboxStore'
import { allEffectiveTeams, allEffectivePlayers, rosterForTeam, picksOwnedByTeam, effectiveTeam, effectivePlayer } from '@/lib/sandboxEngine'
import type { LeagueCode } from '@/types'

export function useEffectiveTeams(league?: LeagueCode) {
  const sandbox = useActiveSandbox()
  return useMemo(() => {
    const teams = allEffectiveTeams(sandbox.state)
    return league ? teams.filter((t) => t.league === league) : teams
  }, [sandbox.state, league])
}

export function useEffectivePlayers() {
  const sandbox = useActiveSandbox()
  return useMemo(() => allEffectivePlayers(sandbox.state), [sandbox.state])
}

export function useEffectiveRoster(teamId: string | undefined) {
  const sandbox = useActiveSandbox()
  return useMemo(() => (teamId ? rosterForTeam(sandbox.state, teamId) : []), [sandbox.state, teamId])
}

export function useEffectivePicks(teamId: string | undefined) {
  const sandbox = useActiveSandbox()
  return useMemo(() => (teamId ? picksOwnedByTeam(sandbox.state, teamId) : []), [sandbox.state, teamId])
}

export function useEffectiveTeam(teamId: string | undefined) {
  const sandbox = useActiveSandbox()
  return useMemo(() => (teamId ? effectiveTeam(sandbox.state, teamId) : undefined), [sandbox.state, teamId])
}

export function useEffectivePlayer(playerId: string | undefined) {
  const sandbox = useActiveSandbox()
  return useMemo(() => (playerId ? effectivePlayer(sandbox.state, playerId) : undefined), [sandbox.state, playerId])
}
