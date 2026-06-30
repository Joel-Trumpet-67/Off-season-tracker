import { Link } from 'react-router-dom'
import { Star, TrendingUp, ArrowLeftRight, Target, Radio } from 'lucide-react'
import { useEffectiveTeams } from '@/hooks/useSandboxData'
import { useUserPrefsStore } from '@/store/userPrefsStore'
import { useActiveSandbox } from '@/store/sandboxStore'
import { useRumorStore } from '@/store/rumorStore'
import { LEAGUES } from '@/data/leagues'
import { LeagueTag } from '@/components/common/LeagueTag'
import { formatMoney, timeAgo } from '@/lib/format'
import type { LeagueCode } from '@/types'

function LeagueSummaryCard({ league }: { league: LeagueCode }) {
  const teams = useEffectiveTeams(league)
  const meta = LEAGUES.find((l) => l.code === league)!
  const top = [...teams].sort((a, b) => b.rating - a.rating)[0]
  const isCollege = meta.kind === 'COLLEGE'

  return (
    <div className="panel p-5">
      <div className="mb-3 flex items-center justify-between">
        <LeagueTag league={league} size="md" />
        <span className="text-xs text-slate-500">{teams.length} teams tracked</span>
      </div>
      <div className="text-sm text-slate-400">{meta.name}</div>
      {top && (
        <div className="mt-3 flex items-center justify-between rounded-lg bg-base-card2 px-3 py-2">
          <div>
            <div className="text-sm font-semibold text-white">{top.city} {top.name}</div>
            <div className="text-xs text-slate-500">
              {isCollege ? `Prestige ${top.prestige}` : `${meta.capLabel}: ${formatMoney(top.capSpace)}`}
            </div>
          </div>
          <div className="text-right">
            <div className="font-display text-xl font-bold text-neon-blue neon-text-blue">{top.rating}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Rating</div>
          </div>
        </div>
      )}
      <Link
        to={isCollege ? `/target-board?league=${league}` : `/trade-machine?league=${league}`}
        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-neon-blue hover:underline"
      >
        {isCollege ? <Target size={13} /> : <ArrowLeftRight size={13} />}
        {isCollege ? 'Open Target Board' : 'Open Trade Machine'}
      </Link>
    </div>
  )
}

function FavoriteTeamRow({ teamId }: { teamId: string }) {
  const teams = useEffectiveTeams()
  const team = teams.find((t) => t.id === teamId)
  const toggle = useUserPrefsStore((s) => s.toggleFavoriteTeam)
  if (!team) return null
  const isCollege = team.league === 'NCAAB' || team.league === 'NCAAF'

  return (
    <div className="flex items-center justify-between border-b border-base-border/60 py-3 last:border-0">
      <div className="flex items-center gap-3">
        <button onClick={() => toggle(teamId)} className="text-neon-yellow">
          <Star size={16} fill="currentColor" />
        </button>
        <div>
          <div className="text-sm font-semibold text-white">{team.city} {team.name}</div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <LeagueTag league={team.league} />
            {isCollege ? `Prestige ${team.prestige}` : formatMoney(team.capSpace)}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4 text-right">
        <div>
          <div className="font-display text-lg font-bold text-white">{team.rating}</div>
          <div className="text-[10px] uppercase tracking-wider text-slate-500">Rating</div>
        </div>
        <div>
          <div className="font-display text-lg font-bold text-neon-green">{team.projectedWins}-{team.losses}</div>
          <div className="text-[10px] uppercase tracking-wider text-slate-500">Proj. Record</div>
        </div>
      </div>
    </div>
  )
}

export function DashboardPage() {
  const favoriteTeamIds = useUserPrefsStore((s) => s.favoriteTeamIds)
  const sandbox = useActiveSandbox()
  const rumors = useRumorStore((s) => s.rumors).slice(0, 5)

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">War Room Dashboard</h1>
          <p className="text-sm text-slate-500">
            Active save file: <span className="text-neon-blue">{sandbox.name}</span>
          </p>
        </div>
        <div className="flex gap-2">
          {sandbox.tradeLog.length > 0 && (
            <span className="rounded-full border border-base-border bg-base-card2 px-3 py-1 text-xs text-slate-400">
              {sandbox.tradeLog.length} trade{sandbox.tradeLog.length === 1 ? '' : 's'} executed
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {LEAGUES.map((l) => (
          <LeagueSummaryCard key={l.code} league={l.code} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="panel p-5 lg:col-span-2">
          <div className="mb-2 flex items-center gap-2">
            <TrendingUp size={16} className="text-neon-blue" />
            <h2 className="font-display text-lg font-semibold text-white">Favorite Teams</h2>
          </div>
          <p className="mb-2 text-xs text-slate-500">Prioritized using your dashboard filters — manage in Settings.</p>
          <div>
            {favoriteTeamIds.length === 0 && <p className="py-6 text-center text-sm text-slate-500">Star a team to pin it here.</p>}
            {favoriteTeamIds.map((id) => (
              <FavoriteTeamRow key={id} teamId={id} />
            ))}
          </div>
        </div>

        <div className="panel p-5">
          <div className="mb-2 flex items-center gap-2">
            <Radio size={16} className="text-neon-orange" />
            <h2 className="font-display text-lg font-semibold text-white">Latest on the Wire</h2>
          </div>
          <div className="space-y-3">
            {rumors.map((r) => (
              <div key={r.id} className="border-b border-base-border/60 pb-3 last:border-0">
                <div className="flex items-center gap-2 text-[11px] text-slate-500">
                  <LeagueTag league={r.league} />
                  <span>{r.source}</span>
                  <span>·</span>
                  <span>{timeAgo(r.timestamp)}</span>
                </div>
                <div className="mt-1 text-sm text-slate-200">{r.headline}</div>
              </div>
            ))}
          </div>
          <Link to="/rumors" className="mt-3 inline-block text-xs font-semibold text-neon-blue hover:underline">
            View full Rumor Wire →
          </Link>
        </div>
      </div>
    </div>
  )
}
