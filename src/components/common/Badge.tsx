import { classNames } from '@/lib/format'

export function Badge({ children, tone = 'default', className }: { children: React.ReactNode; tone?: 'default' | 'success' | 'warn' | 'danger' | 'info'; className?: string }) {
  const tones: Record<string, string> = {
    default: 'bg-base-card2 text-slate-300 border-base-border',
    success: 'bg-neon-green/10 text-neon-green border-neon-green/30',
    warn: 'bg-neon-yellow/10 text-neon-yellow border-neon-yellow/30',
    danger: 'bg-neon-red/10 text-neon-red border-neon-red/30',
    info: 'bg-neon-blue/10 text-neon-blue border-neon-blue/30',
  }
  return (
    <span className={classNames('inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold', tones[tone], className)}>
      {children}
    </span>
  )
}
