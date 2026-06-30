import type { DraftPick, Player, RumorEvent, SandboxRosterState, Team, TradeAssetMove, TradeProposal, TradeValidationMessage, TradeValidationResult } from '@/types'
import { MASTER_PLAYERS, MASTER_TEAMS, MASTER_DRAFT_PICKS, masterPlayerById, masterTeamById } from '@/data/master'
import { recomputeTeamProjection } from './ratings'
import { validateNbaTrade } from './nbaCap'
import { validateNflTrade } from './nflCap'

// ---------------------------------------------------------------------------
// Pure functions that derive "effective" state (master template + a single
// sandbox's overrides) and produce new override sets after a mutation. The
// master template itself is never written to — see data/master.ts.
// ---------------------------------------------------------------------------

export function emptySandboxState(): SandboxRosterState {
  return {
    playerOverrides: {},
    draftPickOverrides: {},
    teamOverrides: {},
    portalCommits: {},
    appliedRumorIds: [],
  }
}

export function effectivePlayer(state: SandboxRosterState, playerId: string): Player | undefined {
  const base = masterPlayerById(playerId)
  if (!base) return undefined
  const override = state.playerOverrides[playerId]
  return override ? { ...base, ...override } : base
}

export function effectiveTeam(state: SandboxRosterState, teamId: string): Team | undefined {
  const base = masterTeamById(teamId)
  if (!base) return undefined
  const override = state.teamOverrides[teamId]
  return override ? { ...base, ...override } : base
}

export function effectiveDraftPick(state: SandboxRosterState, pickId: string): DraftPick | undefined {
  const base = MASTER_DRAFT_PICKS.find((p) => p.id === pickId)
  if (!base) return undefined
  const override = state.draftPickOverrides[pickId]
  return override ? { ...base, ...override } : base
}

export function allEffectivePlayers(state: SandboxRosterState): Player[] {
  return MASTER_PLAYERS.map((p) => effectivePlayer(state, p.id)!)
}

export function rosterForTeam(state: SandboxRosterState, teamId: string): Player[] {
  return allEffectivePlayers(state).filter((p) => p.teamId === teamId)
}

export function allEffectiveTeams(state: SandboxRosterState): Team[] {
  return MASTER_TEAMS.map((t) => effectiveTeam(state, t.id)!)
}

export function picksOwnedByTeam(state: SandboxRosterState, teamId: string): DraftPick[] {
  return MASTER_DRAFT_PICKS.map((p) => effectiveDraftPick(state, p.id)!).filter((p) => p.currentOwnerTeamId === teamId)
}

/** Recomputes rating/projection/cap fields for a team and writes the override. Returns the new teamOverrides map. */
function recomputeTeam(state: SandboxRosterState, teamId: string): Record<string, Partial<Team>> {
  const team = effectiveTeam(state, teamId)!
  const roster = rosterForTeam(state, teamId)
  const { rating, projectedWins, projectedLosses } = recomputeTeamProjection(team, roster)

  let capSpace = team.capSpace
  let capTotal = team.capTotal
  if (team.league === 'NBA' || team.league === 'NFL') {
    const totalSalary = roster.reduce((s, p) => {
      if (p.contract?.type === 'NBA') return s + p.contract.annualSalary
      if (p.contract?.type === 'NFL') return s + p.contract.capHit
      return s
    }, 0)
    capTotal = totalSalary
    const cap = team.league === 'NBA' ? 140_000_000 : 255_000_000
    capSpace = cap - totalSalary
  }

  return {
    ...state.teamOverrides,
    [teamId]: { ...state.teamOverrides[teamId], rating, projectedWins, losses: projectedLosses, capSpace, capTotal },
  }
}

// ---------------------------------------------------------------------------
// Trade execution
// ---------------------------------------------------------------------------

export function validateTrade(
  state: SandboxRosterState,
  league: Player['league'],
  sending: Record<string, TradeAssetMove>
): TradeValidationResult {
  const teamIds = Object.keys(sending)
  const messages: TradeValidationMessage[] = []

  if (teamIds.length < 2) {
    return { status: 'INCOMPLETE', messages: [{ level: 'WARN', message: 'Add at least two teams with assets to evaluate the trade.' }] }
  }

  const totalAssets = teamIds.reduce((s, id) => s + sending[id].playerIds.length + sending[id].draftPickIds.length, 0)
  if (totalAssets === 0) {
    return { status: 'INCOMPLETE', messages: [{ level: 'WARN', message: 'No assets have been added to the trade yet.' }] }
  }

  for (const t of teamIds) {
    if (sending[t].playerIds.length === 0 && sending[t].draftPickIds.length === 0) {
      messages.push({ level: 'WARN', teamId: t, message: `${masterTeamById(t)?.abbreviation} is in the trade but sending nothing.` })
    }
  }

  if (league === 'NBA' || league === 'NFL') {
    for (const teamId of teamIds) {
      const outgoingPlayers = sending[teamId].playerIds.map((id) => effectivePlayer(state, id)!)
      const incomingPlayers = teamIds
        .filter((other) => other !== teamId)
        .flatMap((other) => sending[other].playerIds)
        .map((id) => effectivePlayer(state, id)!)
      const team = effectiveTeam(state, teamId)!

      const teamMessages = league === 'NBA'
        ? validateNbaTrade(team, outgoingPlayers, incomingPlayers)
        : validateNflTrade(team, outgoingPlayers, incomingPlayers)
      messages.push(...teamMessages)
    }
  }

  const hasFail = messages.some((m) => m.level === 'FAIL')
  return { status: hasFail ? 'FAILED' : 'SUCCESSFUL', messages }
}

export function executeTrade(
  state: SandboxRosterState,
  league: Player['league'],
  sending: Record<string, TradeAssetMove>
): { state: SandboxRosterState; proposal: TradeProposal } {
  const teamIds = Object.keys(sending)
  const playerOverrides = { ...state.playerOverrides }
  const draftPickOverrides = { ...state.draftPickOverrides }

  // Every player/pick a team sends goes to every *other* team in a multi-team
  // deal lands with whichever team was designated as receiving it — for
  // simplicity in a 2+ team machine we route each sent asset to the next
  // team in the rotation that is receiving assets from this sender.
  const receivingOrder = teamIds

  for (const fromTeam of teamIds) {
    const assets = sending[fromTeam]
    const destinations = receivingOrder.filter((id) => id !== fromTeam)
    if (destinations.length === 0) continue

    assets.playerIds.forEach((playerId, i) => {
      const dest = destinations[i % destinations.length]
      playerOverrides[playerId] = { ...playerOverrides[playerId], teamId: dest }
    })
    assets.draftPickIds.forEach((pickId, i) => {
      const dest = destinations[i % destinations.length]
      draftPickOverrides[pickId] = { ...draftPickOverrides[pickId], currentOwnerTeamId: dest }
    })
  }

  let next: SandboxRosterState = { ...state, playerOverrides, draftPickOverrides }
  for (const teamId of teamIds) {
    next = { ...next, teamOverrides: recomputeTeam(next, teamId) }
  }

  const proposal: TradeProposal = {
    id: `trade-${Date.now()}`,
    league,
    sending,
    createdAt: new Date().toISOString(),
  }

  return { state: next, proposal }
}

// ---------------------------------------------------------------------------
// College: commit a recruit / portal target to a team
// ---------------------------------------------------------------------------

export function commitTarget(state: SandboxRosterState, playerId: string, teamId: string): SandboxRosterState {
  const playerOverrides = { ...state.playerOverrides, [playerId]: { ...state.playerOverrides[playerId], teamId, isGraduating: false } }
  const portalCommits = { ...state.portalCommits, [playerId]: teamId }
  let next: SandboxRosterState = { ...state, playerOverrides, portalCommits }
  next = { ...next, teamOverrides: recomputeTeam(next, teamId) }

  // Recompute roster needs for the team now that a gap may be filled.
  const team = effectiveTeam(next, teamId)!
  const roster = rosterForTeam(next, teamId)
  const committedPlayer = effectivePlayer(next, playerId)!
  const stillNeeds = (team.rosterNeeds ?? []).filter((pos) => {
    if (pos !== committedPlayer.position) return true
    const atPos = roster.filter((p) => p.position === pos && !p.isGraduating)
    return atPos.length <= 1
  })
  next = { ...next, teamOverrides: { ...next.teamOverrides, [teamId]: { ...next.teamOverrides[teamId], rosterNeeds: stillNeeds } } }

  return next
}

// ---------------------------------------------------------------------------
// "Simulate This" — What-If rumor toggle (Module B)
// ---------------------------------------------------------------------------

export function toggleRumor(state: SandboxRosterState, rumor: RumorEvent): SandboxRosterState {
  const isApplied = state.appliedRumorIds.includes(rumor.id)
  const playerOverrides = { ...state.playerOverrides }
  const affectedTeamIds = new Set(rumor.affectedTeamIds)

  if (!isApplied) {
    // Move each affected player to the OTHER affected team (best-effort 2-team swap semantics).
    rumor.affectedPlayerIds.forEach((playerId) => {
      const player = effectivePlayer(state, playerId)
      if (!player) return
      const destination = rumor.affectedTeamIds.find((id) => id !== player.teamId)
      if (destination) {
        playerOverrides[playerId] = { ...playerOverrides[playerId], __preWhatIfTeamId: player.teamId, teamId: destination } as any
      }
    })
  } else {
    // Revert.
    rumor.affectedPlayerIds.forEach((playerId) => {
      const override = playerOverrides[playerId] as any
      if (override && '__preWhatIfTeamId' in override) {
        const { __preWhatIfTeamId, ...rest } = override
        playerOverrides[playerId] = { ...rest, teamId: __preWhatIfTeamId }
      }
    })
  }

  let next: SandboxRosterState = {
    ...state,
    playerOverrides,
    appliedRumorIds: isApplied
      ? state.appliedRumorIds.filter((id) => id !== rumor.id)
      : [...state.appliedRumorIds, rumor.id],
  }

  for (const teamId of affectedTeamIds) {
    next = { ...next, teamOverrides: recomputeTeam(next, teamId) }
  }

  return next
}
