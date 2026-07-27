'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { communitiesService } from '@/lib/communitiesService'
import { TopNav } from '@/components/top-nav'
import { LeftSidebar } from '@/components/left-sidebar'
import { RightSidebar } from '@/components/right-sidebar'
import { Button } from '@/components/ui/button'
import { Users, Check } from 'lucide-react'

const JOINED_KEY = 'devconnect_joined_communities'

function getJoinedCommunities(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(JOINED_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (e) {
    return []
  }
}

function toggleJoinedCommunity(slug: string): string[] {
  if (typeof window === 'undefined') return []
  try {
    const current = getJoinedCommunities()
    const updated = current.includes(slug)
      ? current.filter((s) => s !== slug)
      : [...current, slug]
    localStorage.setItem(JOINED_KEY, JSON.stringify(updated))
    return updated
  } catch (e) {
    return []
  }
}

export default function CommunitiesPage() {
  const [communities, setCommunities] = useState<any[]>([])
  const [joinedSlugs, setJoinedSlugs] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setJoinedSlugs(getJoinedCommunities())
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

  const handleToggleJoin = (e: React.MouseEvent, slug: string) => {
    e.preventDefault()
    e.stopPropagation()
    const updated = toggleJoinedCommunity(slug)
    setJoinedSlugs(updated)
  }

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
              {communities.map((community: any, idx: number) => {
                const slug = community.slug || community.id || `community-${idx}`
                const isJoined = joinedSlugs.includes(slug)

                return (
                  <Link key={slug} href={`/communities/${slug}`}>
                    <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-5 hover:border-primary/40 transition cursor-pointer group">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition">
                            <Users className="size-5" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground group-hover:text-primary transition">{community.name}</h3>
                            <p className="text-xs text-muted-foreground">
                              {((community.memberCount || community.members_count || 1000) + (isJoined ? 1 : 0)).toLocaleString()} members
                            </p>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                          {community.description}
                        </p>
                      </div>

                      <Button
                        onClick={(e) => handleToggleJoin(e, slug)}
                        variant={isJoined ? 'outline' : 'default'}
                        size="sm"
                        className="mt-4 rounded-xl font-semibold w-full"
                      >
                        {isJoined ? (
                          <span className="flex items-center gap-1.5 text-emerald-400">
                            <Check className="size-3.5" /> Joined
                          </span>
                        ) : (
                          'Join Community'
                        )}
                      </Button>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </main>
        <RightSidebar />
      </div>
    </div>
  )
}
