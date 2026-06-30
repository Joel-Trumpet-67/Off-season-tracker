import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ScenarioComment, ScenarioPost } from '@/types'

interface SocialStoreState {
  posts: ScenarioPost[]
  publish: (post: Omit<ScenarioPost, 'id' | 'createdAt' | 'upvotes' | 'downvotes' | 'comments'>) => void
  vote: (postId: string, direction: 'up' | 'down') => void
  addComment: (postId: string, body: string, author: string, parentId?: string | null) => void
}

const SEED_POSTS: ScenarioPost[] = [
  {
    id: 'post-1',
    sandboxId: 'sandbox-default',
    sandboxName: 'File 1: Offseason Sandbox',
    title: 'Sent my backup PG package for a 2027 unprotected first',
    summary: 'Flipped depth for draft capital — rebuilding around the picks.',
    league: 'NBA',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    author: 'courtside_gm',
    upvotes: 41,
    downvotes: 12,
    comments: [
      { id: 'c1', author: 'capspace_andy', body: 'That pick is going to be a lottery pick, this is a robbery.', createdAt: new Date().toISOString(), parentId: null },
      { id: 'c2', author: 'courtside_gm', body: 'That is the plan honestly.', createdAt: new Date().toISOString(), parentId: 'c1' },
    ],
    snapshot: { tradeOrCommit: 'Backup PG + 2nd → 2027 unprotected 1st', teamsInvolved: ['BOS', 'MIA'] },
  },
  {
    id: 'post-2',
    sandboxId: 'sandbox-default',
    sandboxName: 'File 2: Realistic NFL Offseason',
    title: 'Landed a Blue Chip EDGE off the portal to replace our graduating senior',
    summary: 'Match score was 91 — filled the exact need created by our seniors leaving.',
    league: 'NCAAF',
    createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    author: 'portal_whisperer',
    upvotes: 67,
    downvotes: 4,
    comments: [],
    snapshot: { tradeOrCommit: 'Committed Blue Chip EDGE (Match Score 91)', teamsInvolved: ['UGA'] },
  },
]

export const useSocialStore = create<SocialStoreState>()(
  persist(
    (set, get) => ({
      posts: SEED_POSTS,
      publish: (post) => {
        const newPost: ScenarioPost = {
          ...post,
          id: `post-${Date.now()}`,
          createdAt: new Date().toISOString(),
          upvotes: 0,
          downvotes: 0,
          comments: [],
        }
        set({ posts: [newPost, ...get().posts] })
      },
      vote: (postId, direction) => {
        set({
          posts: get().posts.map((p) =>
            p.id === postId
              ? direction === 'up'
                ? { ...p, upvotes: p.upvotes + 1 }
                : { ...p, downvotes: p.downvotes + 1 }
              : p
          ),
        })
      },
      addComment: (postId, body, author, parentId = null) => {
        const comment: ScenarioComment = { id: `c-${Date.now()}`, author, body, createdAt: new Date().toISOString(), parentId }
        set({
          posts: get().posts.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, comment] } : p)),
        })
      },
    }),
    { name: 'war-room-social' }
  )
)
