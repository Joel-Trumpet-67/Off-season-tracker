import { classNames } from '@/lib/format'

export function MatchScoreBadge({ score }: { score: number }) {
  const tone = score >= 80 ? 'border-neon-green/50 bg-neon-green/10 text-neon-green' : score >= 60 ? 'border-neon-yellow/50 bg-neon-yellow/10 text-neon-yellow' : 'border-base-border text-slate-400'
  return (
    <div className={classNames('flex items-center justify-center rounded-lg border px-2.5 py-1 font-display text-sm font-bold', tone)}>
      {score}
    </div>
  )
}
