import { useState } from 'react'
import { ArrowBigUp, ArrowBigDown, MessageCircle } from 'lucide-react'
import type { ScenarioPost } from '@/types'
import { useSocialStore } from '@/store/socialStore'
import { LeagueTag } from '@/components/common/LeagueTag'
import { timeAgo, classNames } from '@/lib/format'

function CommentThread({ postId, parentId = null, depth = 0 }: { postId: string; parentId?: string | null; depth?: number }) {
  const post = useSocialStore((s) => s.posts.find((p) => p.id === postId))
  const addComment = useSocialStore((s) => s.addComment)
  const [draft, setDraft] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  if (!post) return null

  const children = post.comments.filter((c) => c.parentId === parentId)

  return (
    <div className={classNames(depth > 0 && 'ml-5 border-l border-base-border pl-4')}>
      {children.map((c) => (
        <div key={c.id} className="mt-3">
          <div className="text-xs">
            <span className="font-semibold text-slate-200">{c.author}</span>{' '}
            <span className="text-slate-600">{timeAgo(c.createdAt)}</span>
          </div>
          <p className="text-sm text-slate-400">{c.body}</p>
          <button
            onClick={() => setReplyingTo(replyingTo === c.id ? null : c.id)}
            className="mt-0.5 text-[11px] font-semibold text-slate-500 hover:text-neon-blue"
          >
            Reply
          </button>
          {replyingTo === c.id && (
            <div className="mt-1 flex gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a reply…"
                className="flex-1 rounded-md border border-base-border bg-base-card2 px-2 py-1 text-xs text-slate-200 outline-none"
              />
              <button
                onClick={() => {
                  if (!draft.trim()) return
                  addComment(postId, draft.trim(), 'you', c.id)
                  setDraft('')
                  setReplyingTo(null)
                }}
                className="rounded-md bg-neon-blue px-2 py-1 text-xs font-semibold text-base-bg"
              >
                Reply
              </button>
            </div>
          )}
          <CommentThread postId={postId} parentId={c.id} depth={depth + 1} />
        </div>
      ))}
    </div>
  )
}

export function ScenarioCard({ post }: { post: ScenarioPost }) {
  const vote = useSocialStore((s) => s.vote)
  const addComment = useSocialStore((s) => s.addComment)
  const [showComments, setShowComments] = useState(false)
  const [draft, setDraft] = useState('')

  return (
    <div className="panel p-4">
      <div className="mb-2 flex items-center gap-2 text-[11px] text-slate-500">
        <LeagueTag league={post.league} />
        <span className="font-semibold text-slate-300">{post.author}</span>
        <span>·</span>
        <span>{timeAgo(post.createdAt)}</span>
        <span>·</span>
        <span className="text-neon-blue">{post.sandboxName}</span>
      </div>

      <h3 className="mb-1 text-sm font-semibold text-white">{post.title}</h3>
      <p className="mb-2 text-sm text-slate-400">{post.summary}</p>
      <div className="mb-3 inline-flex rounded-md border border-base-border bg-base-card2 px-2 py-1 text-xs text-slate-300">
        {post.snapshot.tradeOrCommit}
      </div>

      <div className="flex items-center gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-1">
          <button onClick={() => vote(post.id, 'up')} className="hover:text-neon-green">
            <ArrowBigUp size={18} />
          </button>
          <span className="font-semibold text-neon-green">{post.upvotes}</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => vote(post.id, 'down')} className="hover:text-neon-red">
            <ArrowBigDown size={18} />
          </button>
          <span className="font-semibold text-neon-red">{post.downvotes}</span>
        </div>
        <button onClick={() => setShowComments((s) => !s)} className="flex items-center gap-1 hover:text-neon-blue">
          <MessageCircle size={15} />
          {post.comments.length} comments
        </button>
      </div>

      {showComments && (
        <div className="mt-3 border-t border-base-border pt-3">
          <div className="flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Add a comment…"
              className="flex-1 rounded-md border border-base-border bg-base-card2 px-2 py-1 text-xs text-slate-200 outline-none"
            />
            <button
              onClick={() => {
                if (!draft.trim()) return
                addComment(post.id, draft.trim(), 'you', null)
                setDraft('')
              }}
              className="rounded-md bg-neon-blue px-2 py-1 text-xs font-semibold text-base-bg"
            >
              Post
            </button>
          </div>
          <CommentThread postId={post.id} />
        </div>
      )}
    </div>
  )
}
