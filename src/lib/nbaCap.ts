import type { ContractNBA, Player, Team, TradeValidationMessage } from '@/types'

// ---------------------------------------------------------------------------
// NBA CBA Logic Engine (simplified for simulation purposes)
// Salary figures are illustrative, not the real current-CBA numbers.
// ---------------------------------------------------------------------------

export const NBA_CAP = {
  SALARY_CAP: 140_000_000,
  LUXURY_TAX_LINE: 170_000_000,
  FIRST_APRON: 178_000_000,
  SECOND_APRON: 189_000_000,
}

function salaryOf(p: Player): number {
  return p.contract?.type === 'NBA' ? p.contract.annualSalary : 0
}

/**
 * Salary-matching rule of thumb under the CBA: outgoing salary can be
 * matched by incoming salary within a sliding band that tightens as a
 * team's total payroll climbs toward/over the aprons.
 */
function matchTolerance(outgoing: number, teamCapSpace: number, isOverFirstApron: boolean): number {
  if (teamCapSpace > 0) return Infinity // team has cap room, anything fits
  if (isOverFirstApron) {
    // Hard 110% match, no extra band, once you're over the first apron.
    return outgoing * 1.1
  }
  if (outgoing <= 7_500_000) return outgoing * 2 + 250_000
  if (outgoing <= 29_000_000) return outgoing * 1.75 + 250_000
  return outgoing * 1.25 + 250_000
}

export function validateNbaTrade(
  team: Team,
  outgoingPlayers: Player[],
  incomingPlayers: Player[]
): TradeValidationMessage[] {
  const messages: TradeValidationMessage[] = []
  const outgoingTotal = outgoingPlayers.reduce((s, p) => s + salaryOf(p), 0)
  const incomingTotal = incomingPlayers.reduce((s, p) => s + salaryOf(p), 0)
  const capSpace = team.capSpace ?? 0
  const payrollAfter = (team.capTotal ?? 0) - outgoingTotal + incomingTotal

  const isOverFirstApron = payrollAfter > NBA_CAP.FIRST_APRON
  const isOverSecondApron = payrollAfter > NBA_CAP.SECOND_APRON

  const tolerance = matchTolerance(outgoingTotal, capSpace, isOverFirstApron)

  if (incomingTotal > tolerance) {
    messages.push({
      level: 'FAIL',
      teamId: team.id,
      message: `${team.abbreviation}: incoming salary $${(incomingTotal / 1e6).toFixed(1)}M exceeds the CBA match limit of $${(tolerance / 1e6).toFixed(1)}M for $${(outgoingTotal / 1e6).toFixed(1)}M outgoing.`,
    })
  }

  if (isOverSecondApron) {
    messages.push({
      level: 'WARN',
      teamId: team.id,
      message: `${team.abbreviation} would be over the Second Apron ($${(NBA_CAP.SECOND_APRON / 1e6).toFixed(0)}M) — aggregation of outgoing salaries and taking back more salary than sent out are both restricted.`,
    })
  } else if (isOverFirstApron) {
    messages.push({
      level: 'WARN',
      teamId: team.id,
      message: `${team.abbreviation} would be over the First Apron ($${(NBA_CAP.FIRST_APRON / 1e6).toFixed(0)}M) — taxpayer mid-level exception and sign-and-trade restrictions apply.`,
    })
  } else if (payrollAfter > NBA_CAP.LUXURY_TAX_LINE) {
    messages.push({
      level: 'WARN',
      teamId: team.id,
      message: `${team.abbreviation} would land in luxury-tax territory: projected payroll $${(payrollAfter / 1e6).toFixed(1)}M vs. tax line $${(NBA_CAP.LUXURY_TAX_LINE / 1e6).toFixed(0)}M.`,
    })
  }

  outgoingPlayers.forEach((p) => {
    const c = p.contract as ContractNBA | undefined
    if (c?.noTradeClause) {
      messages.push({
        level: 'FAIL',
        teamId: team.id,
        message: `${p.name} holds a no-trade clause and must approve this deal.`,
      })
    }
  })

  return messages
}

export function projectedPayroll(team: Team, outgoing: Player[], incoming: Player[]): number {
  const out = outgoing.reduce((s, p) => s + salaryOf(p), 0)
  const inc = incoming.reduce((s, p) => s + salaryOf(p), 0)
  return (team.capTotal ?? 0) - out + inc
}
