import { useEffect } from 'react'
import { useRumorStore } from '@/store/rumorStore'

/** Simulates a real-time rumor wire (WebSocket/polling) with a client-side interval. */
export function useMockRumorFeed(intervalMs = 25_000) {
  const pushNextLiveRumor = useRumorStore((s) => s.pushNextLiveRumor)

  useEffect(() => {
    const id = setInterval(() => pushNextLiveRumor(), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs, pushNextLiveRumor])
}
