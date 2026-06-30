import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { useMockRumorFeed } from '@/hooks/useMockRumorFeed'

export function AppShell() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  useMockRumorFeed()

  return (
    <div className="flex min-h-screen bg-base-bg bg-grid-overlay">
      <Sidebar open={mobileNavOpen} onNavigate={() => setMobileNavOpen(false)} />
      {mobileNavOpen && (
        <div className="fixed inset-0 z-30 bg-black/60 md:hidden" onClick={() => setMobileNavOpen(false)} />
      )}
      <div className="flex min-h-screen flex-1 flex-col md:pl-0">
        <Header onMenuClick={() => setMobileNavOpen((o) => !o)} />
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
