import { HashRouter, Routes, Route } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { DashboardPage } from '@/pages/DashboardPage'
import { TradeMachinePage } from '@/pages/TradeMachinePage'
import { TargetBoardPage } from '@/pages/TargetBoardPage'
import { RumorsPage } from '@/pages/RumorsPage'
import { SocialHubPage } from '@/pages/SocialHubPage'
import { SandboxesPage } from '@/pages/SandboxesPage'
import { SettingsPage } from '@/pages/SettingsPage'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/trade-machine" element={<TradeMachinePage />} />
          <Route path="/target-board" element={<TargetBoardPage />} />
          <Route path="/rumors" element={<RumorsPage />} />
          <Route path="/social" element={<SocialHubPage />} />
          <Route path="/sandboxes" element={<SandboxesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
