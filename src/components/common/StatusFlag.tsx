import { AlertTriangle, Ban, HeartPulse } from 'lucide-react'
import type { HealthStatus } from '@/types'
import { classNames } from '@/lib/format'

const CONFIG: Record<HealthStatus, { label: string; cls: string; icon?: typeof AlertTriangle }> = {
  HEALTHY: { label: 'Healthy', cls: 'text-slate-500' },
  QUESTIONABLE: { label: 'Questionable', cls: 'text-neon-yellow', icon: AlertTriangle },
  INJURED_IR: { label: 'Injured', cls: 'text-neon-red', icon: HeartPulse },
  OUT: { label: 'Out', cls: 'text-neon-red', icon: HeartPulse },
  SUSPENDED: { label: 'Suspended', cls: 'text-neon-pink', icon: Ban },
}

export function StatusFlag({ status, note, compact }: { status: HealthStatus; note?: string; compact?: boolean }) {
  if (status === 'HEALTHY') return compact ? null : <span className="text-[11px] text-slate-600">Healthy</span>
  const { label, cls, icon: Icon } = CONFIG[status]
  return (
    <span className={classNames('inline-flex items-center gap-1 text-[11px] font-semibold', cls)} title={note}>
      {Icon && <Icon size={12} />}
      {!compact && label}
    </span>
  )
}
