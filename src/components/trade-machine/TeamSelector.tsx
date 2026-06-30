import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { Team } from '@/types'

export function TeamSelector({ teams, excludeIds, onAdd }: { teams: Team[]; excludeIds: string[]; onAdd: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const available = teams.filter((t) => !excludeIds.includes(t.id))

  if (available.length === 0) return null

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="flex h-full min-h-[200px] w-full min-w-[200px] flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-base-border text-slate-500 hover:border-neon-blue/50 hover:text-neon-blue"
      >
        <Plus size={22} />
        <span className="text-sm font-semibold">Add Team to Trade</span>
      </button>
      {open && (
        <div className="absolute left-1/2 top-full z-30 mt-2 w-56 -translate-x-1/2 overflow-hidden rounded-lg border border-base-border bg-base-card shadow-card">
          {available.map((t) => (
            <button
              key={t.id}
              onMouseDown={() => onAdd(t.id)}
              className="block w-full px-3 py-2 text-left text-sm text-slate-300 hover:bg-base-card2"
            >
              {t.city} {t.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
