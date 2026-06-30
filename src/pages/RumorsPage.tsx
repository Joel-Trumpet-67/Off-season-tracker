import { useState } from 'react'
import { useRumorStore } from '@/store/rumorStore'
import { RumorCard } from '@/components/rumors/RumorCard'
import { LEAGUES } from '@/data/leagues'
import { classNames } from '@/lib/format'
import type { LeagueCode } from '@/types'

export function RumorsPage() {
  const rumors = useRumorStore((s) => s.rumors)
  const [filter, setFilter] = useState<LeagueCode | 'ALL'>('ALL')

  const filtered = filter === 'ALL' ? rumors : rumors.filter((r) => r.league === filter)

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Rumor Wire</h1>
        <p className="text-sm text-slate-500">
          Simulated real-time aggregation. New wire updates arrive automatically — toggle "Simulate This" to apply a
          rumor to your active save file and instantly recompute depth charts and win projections.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('ALL')}
          className={classNames('rounded-full border px-3 py-1 text-xs font-semibold', filter === 'ALL' ? 'border-neon-blue/50 bg-neon-blue/10 text-neon-blue' : 'border-base-border text-slate-400')}
        >
          All Leagues
        </button>
        {LEAGUES.map((l) => (
          <button
            key={l.code}
            onClick={() => setFilter(l.code)}
            className={classNames('rounded-full border px-3 py-1 text-xs font-semibold', filter === l.code ? 'border-neon-blue/50 bg-neon-blue/10 text-neon-blue' : 'border-base-border text-slate-400')}
          >
            {l.code}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((r) => (
          <RumorCard key={r.id} rumor={r} />
        ))}
      </div>
    </div>
  )
}
