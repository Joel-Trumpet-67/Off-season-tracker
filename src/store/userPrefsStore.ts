import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { LeagueCode } from '@/types'

interface UserPrefsStoreState {
  favoriteTeamIds: string[]
  favoriteLeagues: LeagueCode[]
  toggleFavoriteTeam: (teamId: string) => void
  toggleFavoriteLeague: (league: LeagueCode) => void
}

export const useUserPrefsStore = create<UserPrefsStoreState>()(
  persist(
    (set, get) => ({
      favoriteTeamIds: ['nba-bos', 'nfl-phi'],
      favoriteLeagues: ['NBA', 'NFL', 'NCAAB', 'NCAAF'],
      toggleFavoriteTeam: (teamId) => {
        const has = get().favoriteTeamIds.includes(teamId)
        set({ favoriteTeamIds: has ? get().favoriteTeamIds.filter((id) => id !== teamId) : [...get().favoriteTeamIds, teamId] })
      },
      toggleFavoriteLeague: (league) => {
        const has = get().favoriteLeagues.includes(league)
        set({ favoriteLeagues: has ? get().favoriteLeagues.filter((l) => l !== league) : [...get().favoriteLeagues, league] })
      },
    }),
    { name: 'war-room-user-prefs' }
  )
)
