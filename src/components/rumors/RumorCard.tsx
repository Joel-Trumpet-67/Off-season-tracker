import { Zap, RotateCcw } from 'lucide-react'
import type { RumorEvent } from '@/types'
import { LeagueTag } from '@/components/common/LeagueTag'
import { timeAgo, classNames } from '@/lib/format'
import { MASTER_TEAMS, masterPlayerById } from '@/data/master'
import { useActiveSandbox, useSandboxStore } from '@/store/sandboxStore'

export function RumorCard({ rumor }: { rumor: RumorEvent }) {
  const sandbox = useActiveSandbox()
  const toggleWhatIf = useSandboxStore((s) => s.toggleWhatIf)
  const applied = sandbox.state.appliedRumorIds.includes(rumor.id)

  const players = rumor.affectedPlayerIds.map((id) => masterPlayerById(id)).filter(Boolean)
  const teams = rumor.affectedTeamIds.map((id) => MASTER_TEAMS.find((t) => t.id === id)).filter(Boolean)

  const confidenceTone = rumor.confidenceScore >= 75 ? 'text-neon-green' : rumor.confidenceScore >= 45 ? 'text-neon-yellow' : 'text-neon-red'

  return (
    <div className={classNames('panel p-4', applied && 'border-neon-blue/50 shadow-neon')}>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
        <LeagueTag league={rumor.league} />
        <span className="font-semibold text-slate-300">{rumor.source}</span>
        <span>·</span>
        <span>{timeAgo(rumor.timestamp)}</span>
        {rumor.simulated && <span className="rounded bg-neon-blue/10 px-1.5 py-0.5 text-neon-blue">LIVE WIRE</span>}
      </div>

      <h3 className="mb-1 text-sm font-semibold text-white">{rumor.headline}</h3>
      <p className="mb-3 text-sm text-slate-400">{rumor.body}</p>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        {teams.map((t) => (
          <span key={t!.id} className="rounded-md bg-base-card2 px-2 py-1 text-xs text-slate-300">
            {t!.abbreviation}
          </span>
        ))}
        {players.map((p) => (
          <span key={p!.id} className="rounded-md border border-base-border px-2 py-1 text-xs text-slate-300">
            {p!.name}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <div className={classNames('text-xs font-semibold', confidenceTone)}>{rumor.confidenceScore}% confidence</div>
        <button
          onClick={() => toggleWhatIf(sandbox.id, rumor.id)}
          className={classNames(
            'flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
            applied
              ? 'border-neon-blue/60 bg-neon-blue/15 text-neon-blue'
              : 'border-base-border text-slate-300 hover:border-neon-blue/50 hover:text-neon-blue'
          )}
        >
          {applied ? <RotateCcw size={13} /> : <Zap size={13} />}
          {applied ? 'Revert Simulation' : 'Simulate This'}
        </button>
      </div>
    </div>
  )
}
