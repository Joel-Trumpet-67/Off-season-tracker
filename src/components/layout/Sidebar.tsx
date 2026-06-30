import { NavLink } from 'react-router-dom'
import { LayoutDashboard, ArrowLeftRight, Target, Radio, Users2, FolderKanban, Settings, Radar } from 'lucide-react'
import { classNames } from '@/lib/format'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/trade-machine', label: 'Trade Machine', icon: ArrowLeftRight },
  { to: '/target-board', label: 'Target Board', icon: Target },
  { to: '/rumors', label: 'Rumor Wire', icon: Radio },
  { to: '/social', label: 'Social Hub', icon: Users2 },
  { to: '/sandboxes', label: 'Save Files', icon: FolderKanban },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar({ open, onNavigate }: { open: boolean; onNavigate?: () => void }) {
  return (
    <aside
      className={classNames(
        'fixed inset-y-0 left-0 z-40 w-64 shrink-0 transform border-r border-base-border bg-base-card transition-transform duration-200 md:static md:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full'
      )}
    >
      <div className="flex h-16 items-center gap-2 border-b border-base-border px-5">
        <Radar className="text-neon-blue" size={22} />
        <span className="font-display text-lg font-bold tracking-wider text-white">
          THE WAR <span className="text-neon-blue neon-text-blue">ROOM</span>
        </span>
      </div>

      <nav className="flex flex-col gap-1 p-3">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              classNames(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-neon-blue/10 text-neon-blue shadow-[inset_0_0_0_1px_rgba(29,155,240,0.35)]'
                  : 'text-slate-400 hover:bg-base-card2 hover:text-slate-100'
              )
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="absolute bottom-0 w-64 border-t border-base-border p-4 text-[11px] text-slate-600">
        Mock data simulation — see README for the data disclaimer.
      </div>
    </aside>
  )
}
