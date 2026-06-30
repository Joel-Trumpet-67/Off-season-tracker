import type { Player } from '@/types'
import { StatusFlag } from '@/components/common/StatusFlag'
import { PlayerAvatar } from '@/components/common/PlayerAvatar'
import { formatMoney, classNames } from '@/lib/format'

export function PlayerRow({ player, selected, onToggle, incoming }: { player: Player; selected: boolean; onToggle?: () => void; incoming?: boolean }) {
  const salary = player.contract?.type === 'NBA' ? player.contract.annualSalary : player.contract?.type === 'NFL' ? player.contract.capHit : undefined

  return (
    <button
      onClick={onToggle}
      disabled={!onToggle}
      className={classNames(
        'flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-colors',
        selected ? 'border-neon-blue/60 bg-neon-blue/10' : incoming ? 'border-neon-green/40 bg-neon-green/5' : 'border-transparent hover:bg-base-card2',
        !onToggle && 'cursor-default'
      )}
    >
      <PlayerAvatar name={player.name} color={player.imageColor} size={28} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-sm text-slate-200">{player.name}</span>
          <StatusFlag status={player.health} note={player.injuryNote} compact />
        </div>
        <div className="text-[11px] text-slate-500">
          {player.position} · OVR {player.overall}
          {player.classYear && ` · ${player.classYear}`}
          {player.isGraduating && <span className="ml-1 text-neon-orange">Graduating</span>}
        </div>
      </div>
      {salary !== undefined && <div className="shrink-0 font-mono text-xs text-slate-400">{formatMoney(salary)}</div>}
    </button>
  )
}
