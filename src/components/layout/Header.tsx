import { useState } from 'react'
import { Menu, ChevronDown, FolderKanban } from 'lucide-react'
import { GlobalSearch } from './GlobalSearch'
import { useSandboxStore, useActiveSandbox } from '@/store/sandboxStore'
import { useNavigate } from 'react-router-dom'

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const sandboxes = useSandboxStore((s) => s.sandboxes)
  const setActiveSandbox = useSandboxStore((s) => s.setActiveSandbox)
  const active = useActiveSandbox()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-base-border bg-base-bg/90 px-4 backdrop-blur md:px-6">
      <button onClick={onMenuClick} className="text-slate-400 hover:text-white md:hidden">
        <Menu size={22} />
      </button>

      <GlobalSearch />

      <div className="ml-auto flex items-center gap-3">
        <div className="relative">
          <button
            onClick={() => setOpen((o) => !o)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            className="flex items-center gap-2 rounded-lg border border-base-border bg-base-card2 px-3 py-2 text-sm text-slate-200 hover:border-neon-blue/50"
          >
            <FolderKanban size={15} className="text-neon-blue" />
            <span className="hidden max-w-[160px] truncate sm:block">{active?.name}</span>
            <ChevronDown size={14} className="text-slate-500" />
          </button>
          {open && (
            <div className="absolute right-0 z-40 mt-2 w-64 overflow-hidden rounded-lg border border-base-border bg-base-card shadow-card">
              {sandboxes.map((sb) => (
                <button
                  key={sb.id}
                  onMouseDown={() => setActiveSandbox(sb.id)}
                  className={`block w-full truncate px-3 py-2 text-left text-sm hover:bg-base-card2 ${sb.id === active?.id ? 'text-neon-blue' : 'text-slate-300'}`}
                >
                  {sb.name}
                </button>
              ))}
              <button
                onMouseDown={() => navigate('/sandboxes')}
                className="block w-full border-t border-base-border px-3 py-2 text-left text-sm text-slate-400 hover:bg-base-card2 hover:text-white"
              >
                Manage save files…
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
