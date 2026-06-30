import { create } from 'zustand'
import type { RumorEvent } from '@/types'
import { MASTER_RUMORS, MASTER_TEAMS, MASTER_PLAYERS } from '@/data/master'
import { generateRumors } from '@/data/rumors'

interface RumorStoreState {
  rumors: RumorEvent[]
  liveTick: number
  pushNextLiveRumor: () => void
}

// Module B: rumor feed. In production this would be a WebSocket/poll against
// a real news aggregation service — here it's mocked by minting one more
// deterministic synthetic rumor per "tick" from the same generator used to
// seed the master feed, simulating a live wire.
export const useRumorStore = create<RumorStoreState>()((set, get) => ({
  rumors: MASTER_RUMORS,
  liveTick: 0,
  pushNextLiveRumor: () => {
    const tick = get().liveTick + 1
    const batch = generateRumors(MASTER_TEAMS, MASTER_PLAYERS, MASTER_RUMORS.length + tick)
    const fresh = batch[0]
    if (!fresh) return
    const live: RumorEvent = { ...fresh, id: `rumor-live-${Date.now()}`, timestamp: new Date().toISOString() }
    set({ rumors: [live, ...get().rumors], liveTick: tick })
  },
}))
