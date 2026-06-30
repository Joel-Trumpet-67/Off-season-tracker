import { Star } from 'lucide-react'
import { useUserPrefsStore } from '@/store/userPrefsStore'
import { MASTER_TEAMS } from '@/data/master'
import { LEAGUES } from '@/data/leagues'
import { LeagueTag } from '@/components/common/LeagueTag'
import { classNames } from '@/lib/format'

export function SettingsPage() {
  const favoriteTeamIds = useUserPrefsStore((s) => s.favoriteTeamIds)
  const favoriteLeagues = useUserPrefsStore((s) => s.favoriteLeagues)
  const toggleFavoriteTeam = useUserPrefsStore((s) => s.toggleFavoriteTeam)
  const toggleFavoriteLeague = useUserPrefsStore((s) => s.toggleFavoriteLeague)

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="font-display text-2xl font-bold text-white">Settings &amp; Personalization</h1>

      <div className="panel p-5">
        <h2 className="mb-3 font-display text-lg font-semibold text-white">Priority Leagues</h2>
        <div className="flex flex-wrap gap-2">
          {LEAGUES.map((l) => (
            <button
              key={l.code}
              onClick={() => toggleFavoriteLeague(l.code)}
              className={classNames(
                'rounded-lg border px-3 py-1.5 text-sm',
                favoriteLeagues.includes(l.code) ? 'border-neon-blue/50 bg-neon-blue/10 text-neon-blue' : 'border-base-border text-slate-400'
              )}
            >
              {l.name}
            </button>
          ))}
        </div>
      </div>

      <div className="panel p-5">
        <h2 className="mb-3 font-display text-lg font-semibold text-white">Favorite Teams</h2>
        <p className="mb-3 text-xs text-slate-500">Starred teams are pinned to the top of your Dashboard.</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {MASTER_TEAMS.map((t) => {
            const isFav = favoriteTeamIds.includes(t.id)
            return (
              <button
                key={t.id}
                onClick={() => toggleFavoriteTeam(t.id)}
                className={classNames(
                  'flex items-center justify-between rounded-lg border px-3 py-2 text-left text-sm',
                  isFav ? 'border-neon-yellow/50 bg-neon-yellow/5' : 'border-base-border'
                )}
              >
                <span className="flex items-center gap-2">
                  <Star size={14} className={isFav ? 'text-neon-yellow' : 'text-slate-600'} fill={isFav ? 'currentColor' : 'none'} />
                  {t.city} {t.name}
                </span>
                <LeagueTag league={t.league} />
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
