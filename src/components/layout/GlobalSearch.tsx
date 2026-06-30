import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, User, Shield, Radio } from 'lucide-react'
import { MASTER_PLAYERS, MASTER_TEAMS } from '@/data/master'
import { useRumorStore } from '@/store/rumorStore'
import { LeagueTag } from '@/components/common/LeagueTag'

type Result =
  | { kind: 'player'; id: string; label: string; sub: string; league: string }
  | { kind: 'team'; id: string; label: string; sub: string; league: string }
  | { kind: 'rumor'; id: string; label: string; sub: string; league: string }

export function GlobalSearch() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const rumors = useRumorStore((s) => s.rumors)
  const containerRef = useRef<HTMLDivElement>(null)

  const results: Result[] = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2) return []

    const playerResults: Result[] = MASTER_PLAYERS.filter((p) => p.name.toLowerCase().includes(q))
      .slice(0, 6)
      .map((p) => ({ kind: 'player', id: p.id, label: p.name, sub: `${p.position} · ${p.teamId ? MASTER_TEAMS.find((t) => t.id === p.teamId)?.abbreviation : 'Unrostered'}`, league: p.league }))

    const teamResults: Result[] = MASTER_TEAMS.filter((t) => `${t.city} ${t.name}`.toLowerCase().includes(q) || t.abbreviation.toLowerCase().includes(q))
      .slice(0, 5)
      .map((t) => ({ kind: 'team', id: t.id, label: `${t.city} ${t.name}`, sub: t.abbreviation, league: t.league }))

    const rumorResults: Result[] = rumors
      .filter((r) => r.headline.toLowerCase().includes(q))
      .slice(0, 4)
      .map((r) => ({ kind: 'rumor', id: r.id, label: r.headline, sub: r.source, league: r.league }))

    return [...playerResults, ...teamResults, ...rumorResults]
  }, [query, rumors])

  function go(result: Result) {
    setOpen(false)
    setQuery('')
    if (result.kind === 'rumor') {
      navigate('/rumors')
      return
    }
    const team = result.kind === 'team' ? MASTER_TEAMS.find((t) => t.id === result.id) : MASTER_TEAMS.find((t) => t.id === MASTER_PLAYERS.find((p) => p.id === result.id)?.teamId)
    const league = result.league
    const isCollege = league === 'NCAAB' || league === 'NCAAF'
    const dest = isCollege ? '/target-board' : '/trade-machine'
    navigate(team ? `${dest}?team=${team.id}&league=${league}` : `${dest}?league=${league}`)
  }

  return (
    <div className="relative w-full max-w-xl" ref={containerRef}>
      <div className="flex items-center gap-2 rounded-lg border border-base-border bg-base-card2 px-3 py-2 focus-within:border-neon-blue/60 focus-within:shadow-neon">
        <Search size={16} className="text-slate-500" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Search players, teams, or rumors across all leagues…"
          className="w-full bg-transparent text-sm text-slate-200 placeholder:text-slate-500 outline-none"
        />
        <kbd className="hidden sm:block rounded border border-base-border px-1.5 py-0.5 text-[10px] text-slate-500">/</kbd>
      </div>

      {open && results.length > 0 && (
        <div className="absolute z-40 mt-2 w-full overflow-hidden rounded-lg border border-base-border bg-base-card shadow-card">
          {results.map((r) => (
            <button
              key={`${r.kind}-${r.id}`}
              onMouseDown={() => go(r)}
              className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-base-card2"
            >
              {r.kind === 'player' && <User size={14} className="text-slate-500" />}
              {r.kind === 'team' && <Shield size={14} className="text-slate-500" />}
              {r.kind === 'rumor' && <Radio size={14} className="text-slate-500" />}
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm text-slate-200">{r.label}</div>
                <div className="truncate text-xs text-slate-500">{r.sub}</div>
              </div>
              <LeagueTag league={r.league as any} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
