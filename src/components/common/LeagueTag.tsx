import type { LeagueCode } from '@/types'
import { classNames } from '@/lib/format'

const STYLES: Record<LeagueCode, string> = {
  NBA: 'bg-neon-blue/15 text-neon-blue border-neon-blue/40',
  NFL: 'bg-neon-green/15 text-neon-green border-neon-green/40',
  NCAAB: 'bg-neon-orange/15 text-neon-orange border-neon-orange/40',
  NCAAF: 'bg-neon-orange/15 text-neon-orange border-neon-orange/40',
}

export function LeagueTag({ league, size = 'sm' }: { league: LeagueCode; size?: 'sm' | 'md' }) {
  return (
    <span
      className={classNames(
        'inline-flex items-center rounded-full border font-display font-semibold tracking-wider',
        STYLES[league],
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
      )}
    >
      {league}
    </span>
  )
}
