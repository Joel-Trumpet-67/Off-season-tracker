import { useState } from 'react'
import { Share2 } from 'lucide-react'
import { useSocialStore } from '@/store/socialStore'
import { ScenarioCard } from '@/components/social/ScenarioCard'
import { PublishScenarioModal } from '@/components/social/PublishScenarioModal'

export function SocialHubPage() {
  const posts = useSocialStore((s) => s.posts)
  const [showPublish, setShowPublish] = useState(false)

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Social Hub</h1>
          <p className="text-sm text-slate-500">Community scenarios from every War Room save file — vote and discuss.</p>
        </div>
        <button
          onClick={() => setShowPublish(true)}
          className="flex items-center gap-2 rounded-lg bg-neon-blue px-4 py-2 text-sm font-semibold text-base-bg shadow-neon"
        >
          <Share2 size={15} /> Publish Scenario
        </button>
      </div>

      <div className="space-y-3">
        {posts
          .slice()
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .map((p) => (
            <ScenarioCard key={p.id} post={p} />
          ))}
      </div>

      {showPublish && <PublishScenarioModal onClose={() => setShowPublish(false)} />}
    </div>
  )
}
