'use client'

import React, { useEffect, useState } from 'react'
import { communitiesService } from '@/lib/communitiesService'
import { TopNav } from '@/components/top-nav'
import { LeftSidebar } from '@/components/left-sidebar'
import { RightSidebar } from '@/components/right-sidebar'
import { Button } from '@/components/ui/button'
import { Users } from 'lucide-react'

export default function CommunitiesPage() {
  const [communities, setCommunities] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        const res = await communitiesService.getCommunities({ page: 1, limit: 20 })
        setCommunities(res.data?.data?.communities || [])
      } catch (err) {
        console.error('Failed to fetch communities:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchCommunities()
  }, [])

  return (
    <div className="min-h-svh bg-background">
      <TopNav />
      <div className="mx-auto flex w-full max-w-[1600px] gap-6 px-0 sm:px-4">
        <LeftSidebar />
        <main className="min-h-svh w-full max-w-2xl flex-1 border-x border-border/70 p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold">Communities</h1>
              <p className="text-sm text-muted-foreground">Join communities built around tools, languages, and frameworks.</p>
            </div>
          </div>

          {loading ? (
            <div className="py-20 text-center text-sm text-muted-foreground">
              Loading communities…
            </div>
          ) : communities.length === 0 ? (
            <div className="py-20 text-center text-sm text-muted-foreground">
              No communities found ✦
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {communities.map((community: any, idx: number) => (
                <div
                  key={community.id || community._id || idx}
                  className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 hover:border-primary/40 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Users className="size-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{community.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {(community.memberCount || community.members_count || 1).toLocaleString()} members
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {community.description}
                  </p>
                  <Button variant="outline" size="sm" className="mt-auto rounded-xl">
                    Join Community
                  </Button>
                </div>
              ))}
            </div>
          )}
        </main>
        <RightSidebar />
      </div>
    </div>
  )
}
