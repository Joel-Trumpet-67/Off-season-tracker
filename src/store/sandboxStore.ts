import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { LeagueCode, SandboxFile, TradeAssetMove } from '@/types'
import { emptySandboxState, executeTrade, commitTarget, toggleRumor } from '@/lib/sandboxEngine'
import { MASTER_RUMORS } from '@/data/master'

interface SandboxStoreState {
  sandboxes: SandboxFile[]
  activeSandboxId: string | null
  createSandbox: (name: string, description: string, leagueFocus: LeagueCode[]) => string
  deleteSandbox: (id: string) => void
  renameSandbox: (id: string, name: string) => void
  setActiveSandbox: (id: string) => void
  runTrade: (sandboxId: string, league: LeagueCode, sending: Record<string, TradeAssetMove>) => void
  commitRecruit: (sandboxId: string, playerId: string, teamId: string) => void
  toggleWhatIf: (sandboxId: string, rumorId: string) => void
}

function seedDefaultSandbox(): SandboxFile {
  const now = new Date().toISOString()
  return {
    id: 'sandbox-default',
    name: 'File 1: Offseason Sandbox',
    description: 'Your first save file — seeded from the live master rosters.',
    createdAt: now,
    updatedAt: now,
    leagueFocus: ['NBA', 'NFL', 'NCAAB', 'NCAAF'],
    state: emptySandboxState(),
    tradeLog: [],
  }
}

export const useSandboxStore = create<SandboxStoreState>()(
  persist(
    (set, get) => ({
      sandboxes: [seedDefaultSandbox()],
      activeSandboxId: 'sandbox-default',

      createSandbox: (name, description, leagueFocus) => {
        const id = `sandbox-${Date.now()}`
        const now = new Date().toISOString()
        const file: SandboxFile = {
          id,
          name,
          description,
          createdAt: now,
          updatedAt: now,
          leagueFocus,
          state: emptySandboxState(),
          tradeLog: [],
        }
        set((s) => ({ sandboxes: [...s.sandboxes, file], activeSandboxId: id }))
        return id
      },

      deleteSandbox: (id) => {
        set((s) => {
          const remaining = s.sandboxes.filter((sb) => sb.id !== id)
          const nextActive = s.activeSandboxId === id ? remaining[0]?.id ?? null : s.activeSandboxId
          return { sandboxes: remaining.length ? remaining : [seedDefaultSandbox()], activeSandboxId: remaining.length ? nextActive : 'sandbox-default' }
        })
      },

      renameSandbox: (id, name) => {
        set((s) => ({
          sandboxes: s.sandboxes.map((sb) => (sb.id === id ? { ...sb, name, updatedAt: new Date().toISOString() } : sb)),
        }))
      },

      setActiveSandbox: (id) => set({ activeSandboxId: id }),

      runTrade: (sandboxId, league, sending) => {
        const sandbox = get().sandboxes.find((sb) => sb.id === sandboxId)
        if (!sandbox) return
        const { state, proposal } = executeTrade(sandbox.state, league, sending)
        set((s) => ({
          sandboxes: s.sandboxes.map((sb) =>
            sb.id === sandboxId
              ? { ...sb, state, tradeLog: [proposal, ...sb.tradeLog], updatedAt: new Date().toISOString() }
              : sb
          ),
        }))
      },

      commitRecruit: (sandboxId, playerId, teamId) => {
        const sandbox = get().sandboxes.find((sb) => sb.id === sandboxId)
        if (!sandbox) return
        const state = commitTarget(sandbox.state, playerId, teamId)
        set((s) => ({
          sandboxes: s.sandboxes.map((sb) => (sb.id === sandboxId ? { ...sb, state, updatedAt: new Date().toISOString() } : sb)),
        }))
      },

      toggleWhatIf: (sandboxId, rumorId) => {
        const sandbox = get().sandboxes.find((sb) => sb.id === sandboxId)
        const rumor = MASTER_RUMORS.find((r) => r.id === rumorId)
        if (!sandbox || !rumor) return
        const state = toggleRumor(sandbox.state, rumor)
        set((s) => ({
          sandboxes: s.sandboxes.map((sb) => (sb.id === sandboxId ? { ...sb, state, updatedAt: new Date().toISOString() } : sb)),
        }))
      },
    }),
    { name: 'war-room-sandboxes' }
  )
)

export const useActiveSandbox = () =>
  useSandboxStore((s) => s.sandboxes.find((sb) => sb.id === s.activeSandboxId) ?? s.sandboxes[0])
