import { useState } from 'react'
import { Modal } from '@/components/common/Modal'
import { useActiveSandbox } from '@/store/sandboxStore'
import { useSocialStore } from '@/store/socialStore'
import type { LeagueCode } from '@/types'
import { LEAGUES } from '@/data/leagues'

export function PublishScenarioModal({ onClose }: { onClose: () => void }) {
  const sandbox = useActiveSandbox()
  const publish = useSocialStore((s) => s.publish)
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [league, setLeague] = useState<LeagueCode>(sandbox.leagueFocus[0] ?? 'NBA')

  function submit() {
    if (!title.trim()) return
    publish({
      sandboxId: sandbox.id,
      sandboxName: sandbox.name,
      title: title.trim(),
      summary: summary.trim() || 'A scenario shared from the War Room.',
      league,
      author: 'you',
      snapshot: {
        tradeOrCommit: sandbox.tradeLog[0]
          ? `Trade #${sandbox.tradeLog.length} from ${sandbox.name}`
          : Object.keys(sandbox.state.portalCommits).length
          ? 'Recent roster commit'
          : 'Snapshot of current sandbox state',
        teamsInvolved: [],
      },
    })
    onClose()
  }

  return (
    <Modal title="Publish Scenario" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-xs text-slate-500">
          Publishes a snapshot of <span className="text-neon-blue">{sandbox.name}</span> to the community feed for
          voting and discussion. This does not affect your save file.
        </p>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Sent my backup PG package for a 2027 unprotected first"
            className="w-full rounded-lg border border-base-border bg-base-card2 px-3 py-2 text-sm text-slate-200 outline-none focus:border-neon-blue/60"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Summary</label>
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-base-border bg-base-card2 px-3 py-2 text-sm text-slate-200 outline-none focus:border-neon-blue/60"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">League</label>
          <select
            value={league}
            onChange={(e) => setLeague(e.target.value as LeagueCode)}
            className="w-full rounded-lg border border-base-border bg-base-card2 px-3 py-2 text-sm text-slate-200 outline-none focus:border-neon-blue/60"
          >
            {LEAGUES.map((l) => (
              <option key={l.code} value={l.code}>{l.name}</option>
            ))}
          </select>
        </div>
        <button
          onClick={submit}
          disabled={!title.trim()}
          className="w-full rounded-lg bg-neon-blue py-2.5 text-sm font-semibold text-base-bg disabled:opacity-40"
        >
          Publish to Community Feed
        </button>
      </div>
    </Modal>
  )
}
