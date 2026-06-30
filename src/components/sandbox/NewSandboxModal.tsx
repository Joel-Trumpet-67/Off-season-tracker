import { useState } from 'react'
import { Modal } from '@/components/common/Modal'
import { LEAGUES } from '@/data/leagues'
import { useSandboxStore } from '@/store/sandboxStore'
import type { LeagueCode } from '@/types'
import { classNames } from '@/lib/format'

export function NewSandboxModal({ onClose }: { onClose: () => void }) {
  const createSandbox = useSandboxStore((s) => s.createSandbox)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [leagues, setLeagues] = useState<LeagueCode[]>(['NBA'])

  function toggleLeague(code: LeagueCode) {
    setLeagues((prev) => (prev.includes(code) ? prev.filter((l) => l !== code) : [...prev, code]))
  }

  function submit() {
    if (!name.trim()) return
    createSandbox(name.trim(), description.trim(), leagues.length ? leagues : ['NBA'])
    onClose()
  }

  return (
    <Modal title="New Save File" onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Save Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder='e.g. "Crazy NBA Trades"'
            className="w-full rounded-lg border border-base-border bg-base-card2 px-3 py-2 text-sm text-slate-200 outline-none focus:border-neon-blue/60"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Description (optional)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-base-border bg-base-card2 px-3 py-2 text-sm text-slate-200 outline-none focus:border-neon-blue/60"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">League Focus</label>
          <div className="flex flex-wrap gap-2">
            {LEAGUES.map((l) => (
              <button
                key={l.code}
                onClick={() => toggleLeague(l.code)}
                className={classNames(
                  'rounded-lg border px-3 py-1.5 text-sm',
                  leagues.includes(l.code) ? 'border-neon-blue/50 bg-neon-blue/10 text-neon-blue' : 'border-base-border text-slate-400'
                )}
              >
                {l.code}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-500">
          This file seeds from the read-only master rosters. Trades, commits, and rumor simulations inside it never affect
          other save files.
        </p>
        <button
          onClick={submit}
          disabled={!name.trim()}
          className="w-full rounded-lg bg-neon-blue py-2.5 text-sm font-semibold text-base-bg disabled:opacity-40"
        >
          Create Save File
        </button>
      </div>
    </Modal>
  )
}
