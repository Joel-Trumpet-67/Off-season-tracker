import { useState } from 'react'
import { Plus, Trash2, CheckCircle2, FolderKanban } from 'lucide-react'
import { useSandboxStore } from '@/store/sandboxStore'
import { NewSandboxModal } from '@/components/sandbox/NewSandboxModal'
import { LeagueTag } from '@/components/common/LeagueTag'
import { classNames } from '@/lib/format'

export function SandboxesPage() {
  const sandboxes = useSandboxStore((s) => s.sandboxes)
  const activeSandboxId = useSandboxStore((s) => s.activeSandboxId)
  const setActiveSandbox = useSandboxStore((s) => s.setActiveSandbox)
  const deleteSandbox = useSandboxStore((s) => s.deleteSandbox)
  const [showNew, setShowNew] = useState(false)

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Save Files</h1>
          <p className="text-sm text-slate-500">Isolated simulation sandboxes, each seeded from the read-only master rosters.</p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          className="flex items-center gap-2 rounded-lg bg-neon-blue px-4 py-2 text-sm font-semibold text-base-bg shadow-neon"
        >
          <Plus size={16} /> New Save File
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {sandboxes.map((sb) => {
          const isActive = sb.id === activeSandboxId
          return (
            <div
              key={sb.id}
              className={classNames('panel p-5', isActive && 'border-neon-blue/50 shadow-neon')}
            >
              <div className="mb-2 flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <FolderKanban size={18} className="text-neon-blue" />
                  <h2 className="font-display text-lg font-semibold text-white">{sb.name}</h2>
                </div>
                {isActive && <CheckCircle2 size={18} className="text-neon-green" />}
              </div>
              {sb.description && <p className="mb-3 text-sm text-slate-400">{sb.description}</p>}
              <div className="mb-3 flex flex-wrap gap-1.5">
                {sb.leagueFocus.map((l) => (
                  <LeagueTag key={l} league={l} />
                ))}
              </div>
              <div className="mb-4 flex gap-4 text-xs text-slate-500">
                <span>{sb.tradeLog.length} trade{sb.tradeLog.length === 1 ? '' : 's'}</span>
                <span>{Object.keys(sb.state.portalCommits).length} commits</span>
                <span>{sb.state.appliedRumorIds.length} what-ifs active</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveSandbox(sb.id)}
                  disabled={isActive}
                  className="flex-1 rounded-lg border border-neon-blue/40 bg-neon-blue/10 py-2 text-xs font-semibold text-neon-blue disabled:opacity-40"
                >
                  {isActive ? 'Active File' : 'Switch To This File'}
                </button>
                <button
                  onClick={() => deleteSandbox(sb.id)}
                  className="rounded-lg border border-base-border px-3 py-2 text-slate-500 hover:border-neon-red/50 hover:text-neon-red"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {showNew && <NewSandboxModal onClose={() => setShowNew(false)} />}
    </div>
  )
}
