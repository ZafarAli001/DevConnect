'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { posts } from '@/lib/data'
import { PostCard } from '@/components/post-card'
import { FeaturedProjects } from '@/components/featured-projects'
import { ContributionHeatmap } from '@/components/contribution-heatmap'

const tabs = ['Posts', 'Projects', 'Activity'] as const
type Tab = (typeof tabs)[number]

export function ProfileContent({ username }: { username?: string }) {
  const [tab, setTab] = useState<Tab>('Posts')
  const targetUsername = username || 'mayacodes'
  const profilePosts = posts.filter((p) => !targetUsername || p.author.username === targetUsername)

  return (
    <div className="mt-5">
      {/* Sticky tabs */}
      <div className="sticky top-16 z-30 flex rounded-2xl border border-border bg-background/70 p-1 backdrop-blur-xl">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'flex-1 rounded-xl py-2.5 text-sm font-medium transition-colors',
              tab === t
                ? 'bg-card text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-6">
        {tab === 'Posts' && (
          <>
            <FeaturedProjects />
            <ContributionHeatmap />
            <div>
              <h2 className="mb-3 px-1 text-base font-semibold">Recent Posts</h2>
              <div className="flex flex-col gap-4">
                {profilePosts.map((p) => (
                  <PostCard key={p.id} post={p} />
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'Projects' && <FeaturedProjects />}

        {tab === 'Activity' && (
          <>
            <ContributionHeatmap />
            <div className="flex flex-col gap-4">
              {profilePosts.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
