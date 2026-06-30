import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react'
import type { TradeValidationResult } from '@/types'
import { classNames } from '@/lib/format'

export function TradeStatusBar({
  result,
  onExecute,
  onReset,
  canExecute,
}: {
  result: TradeValidationResult
  onExecute: () => void
  onReset: () => void
  canExecute: boolean
}) {
  const status = result.status

  return (
    <div className="sticky bottom-0 z-20 mt-4 rounded-xl border border-base-border bg-base-card/95 p-4 shadow-card backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {status === 'SUCCESSFUL' && <CheckCircle2 className="text-neon-green" size={22} />}
          {status === 'FAILED' && <XCircle className="text-neon-red" size={22} />}
          {status === 'INCOMPLETE' && <AlertCircle className="text-slate-500" size={22} />}
          <span
            className={classNames(
              'font-display text-lg font-bold tracking-wide',
              status === 'SUCCESSFUL' && 'text-neon-green neon-text-green',
              status === 'FAILED' && 'text-neon-red',
              status === 'INCOMPLETE' && 'text-slate-400'
            )}
          >
            {status === 'SUCCESSFUL' && 'TRADE SUCCESSFUL'}
            {status === 'FAILED' && 'TRADE FAILED'}
            {status === 'INCOMPLETE' && 'BUILD YOUR TRADE'}
          </span>
        </div>
        <div className="flex gap-2">
          <button onClick={onReset} className="rounded-lg border border-base-border px-4 py-2 text-sm text-slate-400 hover:text-white">
            Clear
          </button>
          <button
            onClick={onExecute}
            disabled={!canExecute}
            className="rounded-lg bg-neon-blue px-5 py-2 text-sm font-semibold text-base-bg shadow-neon disabled:cursor-not-allowed disabled:opacity-30"
          >
            Execute Trade
          </button>
        </div>
      </div>

      {result.messages.length > 0 && (
        <ul className="mt-3 space-y-1 border-t border-base-border pt-3">
          {result.messages.map((m, i) => (
            <li
              key={i}
              className={classNames(
                'text-xs',
                m.level === 'FAIL' && 'text-neon-red',
                m.level === 'WARN' && 'text-neon-yellow',
                m.level === 'OK' && 'text-neon-green'
              )}
            >
              {m.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
