import type { ContractNFL, Player, Team, TradeValidationMessage } from '@/types'

// ---------------------------------------------------------------------------
// NFL Cap Logic Engine
// Dead money on trade = remaining un-amortized signing-bonus proration that
// accelerates onto the current cap year the moment a player is traded/cut.
// ---------------------------------------------------------------------------

export const NFL_CAP = {
  SALARY_CAP: 255_000_000,
}

function nflContract(p: Player): ContractNFL | undefined {
  return p.contract?.type === 'NFL' ? p.contract : undefined
}

/** Dead money incurred by the sending team for trading this player away now. */
export function calculateDeadMoney(p: Player): number {
  const c = nflContract(p)
  if (!c) return 0
  // Remaining proration accelerates into this year's dead cap.
  return Math.round(c.signingBonusProration * c.yearsRemaining)
}

/** Cap relief a team gets from trading a player (their current cap hit minus the dead money left behind). */
export function capRelief(p: Player): number {
  const c = nflContract(p)
  if (!c) return 0
  return Math.max(0, c.capHit - calculateDeadMoney(p))
}

export function validateNflTrade(
  team: Team,
  outgoingPlayers: Player[],
  incomingPlayers: Player[]
): TradeValidationMessage[] {
  const messages: TradeValidationMessage[] = []
  const incomingCapHits = incomingPlayers.reduce((s, p) => s + (nflContract(p)?.capHit ?? 0), 0)
  const reliefFromOutgoing = outgoingPlayers.reduce((s, p) => s + capRelief(p), 0)
  const deadMoneyIncurred = outgoingPlayers.reduce((s, p) => s + calculateDeadMoney(p), 0)

  const projectedCapSpace = (team.capSpace ?? 0) + reliefFromOutgoing - incomingCapHits - deadMoneyIncurred

  if (projectedCapSpace < 0) {
    messages.push({
      level: 'FAIL',
      teamId: team.id,
      message: `${team.abbreviation}: trade pushes cap space to -$${Math.abs(projectedCapSpace / 1e6).toFixed(2)}M. Restructure a contract, cut a player, or remove an asset.`,
    })
  } else if (projectedCapSpace < 2_000_000) {
    messages.push({
      level: 'WARN',
      teamId: team.id,
      message: `${team.abbreviation}: tight cap room after trade — only $${(projectedCapSpace / 1e6).toFixed(2)}M remaining.`,
    })
  }

  if (deadMoneyIncurred > 0) {
    messages.push({
      level: 'WARN',
      teamId: team.id,
      message: `${team.abbreviation} absorbs $${(deadMoneyIncurred / 1e6).toFixed(2)}M in dead money from accelerated signing-bonus proration.`,
    })
  }

  return messages
}

export function projectedCapSpace(team: Team, outgoing: Player[], incoming: Player[]): number {
  const incomingCapHits = incoming.reduce((s, p) => s + (nflContract(p)?.capHit ?? 0), 0)
  const reliefFromOutgoing = outgoing.reduce((s, p) => s + capRelief(p), 0)
  const deadMoneyIncurred = outgoing.reduce((s, p) => s + calculateDeadMoney(p), 0)
  return (team.capSpace ?? 0) + reliefFromOutgoing - incomingCapHits - deadMoneyIncurred
}
