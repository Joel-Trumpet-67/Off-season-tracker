import { X } from 'lucide-react'
import type { Team, TradeAssetMove } from '@/types'
import { useEffectiveRoster, useEffectivePicks } from '@/hooks/useSandboxData'
import { masterPlayerById } from '@/data/master'
import { PlayerRow } from './PlayerRow'
import { DraftPickChip } from './DraftPickChip'
import { formatMoney } from '@/lib/format'

export function TeamPanel({
  team,
  assets,
  onToggleAsset,
  incomingPlayerIds,
  incomingPickIds,
  onRemove,
}: {
  team: Team
  assets: TradeAssetMove
  onToggleAsset: (kind: 'player' | 'pick', id: string) => void
  incomingPlayerIds: string[]
  incomingPickIds: string[]
  onRemove: () => void
}) {
  const roster = useEffectiveRoster(team.id).sort((a, b) => b.overall - a.overall)
  const picks = useEffectivePicks(team.id)

  return (
    <div className="panel flex h-full min-w-[280px] flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-base-border px-4 py-3">
        <div>
          <div className="font-display font-semibold text-white">{team.city} {team.name}</div>
          <div className="text-[11px] text-slate-500">
            {team.league === 'NBA' || team.league === 'NFL' ? `Cap Space: ${formatMoney(team.capSpace)}` : `Prestige ${team.prestige}`}
          </div>
        </div>
        <button onClick={onRemove} className="text-slate-500 hover:text-neon-red">
          <X size={16} />
        </button>
      </div>

      {incomingPlayerIds.length + incomingPickIds.length > 0 && (
        <div className="border-b border-base-border bg-neon-green/5 px-3 py-2">
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-neon-green">Receiving</div>
          <div className="flex flex-wrap gap-1.5">
            {incomingPlayerIds.map((id) => {
              const p = masterPlayerById(id)
              return p ? <span key={id} className="rounded bg-base-card2 px-2 py-0.5 text-[11px] text-slate-200">{p.name}</span> : null
            })}
            {incomingPickIds.map((id) => (
              <span key={id} className="rounded bg-base-card2 px-2 py-0.5 text-[11px] text-slate-200">{id.split('-').slice(-2).join(' Rd ')}</span>
            ))}
          </div>
        </div>
      )}

      <div className="scroll-thin flex-1 space-y-1 overflow-y-auto p-2" style={{ maxHeight: 420 }}>
        {roster.map((p) => (
          <PlayerRow key={p.id} player={p} selected={assets.playerIds.includes(p.id)} onToggle={() => onToggleAsset('player', p.id)} />
        ))}
      </div>

      {picks.length > 0 && (
        <div className="border-t border-base-border p-2.5">
          <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Draft Assets</div>
          <div className="flex flex-wrap gap-1.5">
            {picks.map((pick) => (
              <DraftPickChip key={pick.id} pick={pick} selected={assets.draftPickIds.includes(pick.id)} onToggle={() => onToggleAsset('pick', pick.id)} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
