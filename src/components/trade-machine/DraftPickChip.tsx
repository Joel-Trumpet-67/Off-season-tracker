import type { DraftPick } from '@/types'
import { classNames } from '@/lib/format'

export function DraftPickChip({ pick, selected, onToggle }: { pick: DraftPick; selected: boolean; onToggle?: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={classNames(
        'rounded-md border px-2.5 py-1.5 text-left text-xs transition-colors',
        selected ? 'border-neon-blue/60 bg-neon-blue/10 text-neon-blue' : 'border-base-border text-slate-300 hover:bg-base-card2'
      )}
    >
      <div className="font-semibold">{pick.season} Rd {pick.round}</div>
      {pick.protections && <div className="text-[10px] text-slate-500">{pick.protections}</div>}
    </button>
  )
}
