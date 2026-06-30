import type { Player, Team } from '@/types'
import { PlayerAvatar } from '@/components/common/PlayerAvatar'
import { MatchScoreBadge } from './MatchScoreBadge'
import { computeMatchScore } from '@/lib/matchScore'
import { classNames } from '@/lib/format'

const TIER_TONE: Record<NonNullable<Player['recruitTier']>, string> = {
  ELITE: 'text-neon-pink',
  BLUE_CHIP: 'text-neon-blue',
  SOLID: 'text-slate-300',
  SLEEPER: 'text-slate-500',
}

export function TargetRow({ player, team, committedTeamId, onCommit, isNeed }: { player: Player; team: Team | undefined; committedTeamId?: string | null; onCommit: () => void; isNeed: boolean }) {
  const score = team ? computeMatchScore(team, player) : null
  const committed = !!committedTeamId

  return (
    <div className="flex items-center gap-3 rounded-lg border border-base-border/70 px-3 py-2.5">
      <span className="w-7 text-center font-mono text-xs text-slate-600">#{player.nationalRank}</span>
      <PlayerAvatar name={player.name} color={player.imageColor} size={32} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-slate-200">{player.name}</span>
          {isNeed && <span className="rounded bg-neon-orange/10 px-1.5 py-0.5 text-[10px] font-semibold text-neon-orange">NEED</span>}
        </div>
        <div className="text-[11px] text-slate-500">
          {player.position} · OVR {player.overall} · {player.homeState}
          <span className={classNames('ml-1.5 font-semibold', TIER_TONE[player.recruitTier ?? 'SOLID'])}>{player.recruitTier?.replace('_', ' ')}</span>
        </div>
      </div>
      {score !== null && <MatchScoreBadge score={score} />}
      {committed ? (
        <span className="rounded-lg border border-neon-green/40 bg-neon-green/10 px-3 py-1.5 text-xs font-semibold text-neon-green">Committed</span>
      ) : (
        <button onClick={onCommit} className="rounded-lg bg-neon-blue px-3 py-1.5 text-xs font-semibold text-base-bg hover:shadow-neon">
          Commit to Team
        </button>
      )}
    </div>
  )
}
