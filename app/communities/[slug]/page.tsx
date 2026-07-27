'use client'

import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import axios from '@/lib/axios'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/components/auth-provider'
import { communitiesService } from '@/lib/communitiesService'
import { TopNav } from '@/components/top-nav'
import { LeftSidebar } from '@/components/left-sidebar'
import { RightSidebar } from '@/components/right-sidebar'
import { Users, ShieldAlert, Pin, BarChart2, MessageSquare, Check } from 'lucide-react'

const JOINED_KEY = 'devconnect_joined_communities'

function isSlugJoined(slug: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = localStorage.getItem(JOINED_KEY)
    const list: string[] = raw ? JSON.parse(raw) : []
    return list.includes(slug)
  } catch (e) {
    return false
  }
}

function toggleJoined(slug: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = localStorage.getItem(JOINED_KEY)
    const list: string[] = raw ? JSON.parse(raw) : []
    const next = list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]
    localStorage.setItem(JOINED_KEY, JSON.stringify(next))
    return next.includes(slug)
  } catch (e) {
    return false
  }
}

export default function CommunityDetailPage() {
  const params = useParams()
  const slug = params?.slug as string
  const { user } = useAuth()
  const [community, setCommunity] = useState<any>(null)
  const [members, setMembers] = useState<any[]>([])
  const [feed, setFeed] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'feed' | 'members' | 'moderation'>('feed')
  const [isMember, setIsMember] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    setIsMember(isSlugJoined(slug))
    const fetchCommunityData = async () => {
      try {
        const res = await axios.get(`/communities/${slug}`)
        const data = res.data?.data?.community || {
          name: slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
          slug,
          description: `The official developer community for ${slug.replace(/-/g, ' ')}. Share code, ask questions, and collaborate with developers worldwide.`,
          memberCount: 2450,
          rules: ['Be respectful', 'No spam or self-promotion without context', 'Use syntax highlighting for code'],
        }
        setCommunity(data)

        const communityMembers = await communitiesService.getMembers(slug)
        setMembers(communityMembers)

        const posts = await communitiesService.getCommunityFeed(slug)
        setFeed(posts)
      } catch (err) {
        console.error('Failed to fetch community detail:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchCommunityData()
  }, [slug])

  const handleToggleJoin = () => {
    const nextState = toggleJoined(slug)
    setIsMember(nextState)
    if (community) {
      setCommunity({
        ...community,
        memberCount: Math.max(1, (community.memberCount || 100) + (nextState ? 1 : -1)),
      })
    }
  }

  const handlePromote = async (userId: string) => {
    try {
      await communitiesService.updateMemberRole(slug, userId, 'moderator')
      const updated = await communitiesService.getMembers(slug)
      setMembers(updated)
    } catch (err) {
      console.error('Promote failed:', err)
    }
  }

  return (
    <div className="min-h-svh bg-background">
      <TopNav />
      <div className="mx-auto flex w-full max-w-[1600px] gap-6 px-0 sm:px-4">
        <LeftSidebar />
        <main className="min-h-svh w-full max-w-2xl flex-1 border-x border-border/70 p-6">
          {loading ? (
            <div className="space-y-4 animate-pulse py-10">
              <div className="h-10 bg-muted rounded w-1/3"></div>
              <div className="h-4 bg-muted rounded w-2/3"></div>
              <div className="h-48 bg-muted rounded"></div>
            </div>
          ) : !community ? (
            <div className="flex justify-center py-20 text-muted-foreground">Community not found</div>
          ) : (
            <div>
              {/* Banner Header */}
              <div className="relative rounded-2xl bg-gradient-to-r from-primary/20 via-indigo-600/10 to-transparent p-6 mb-6 border border-border">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-xl">
                        {community.name?.[0]?.toUpperCase() || 'C'}
                      </div>
                      <div>
                        <h1 className="text-2xl font-bold tracking-tight">{community.name}</h1>
                        <span className="text-xs text-muted-foreground">c/{community.slug}</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground max-w-xl mb-4 leading-relaxed">{community.description}</p>
                    <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="size-4 text-primary" /> {((community.memberCount || 100) + (isMember ? 1 : 0)).toLocaleString()} Members
                      </span>
                    </div>
                  </div>

                  <Button
                    onClick={handleToggleJoin}
                    variant={isMember ? 'outline' : 'default'}
                    className="rounded-xl font-semibold shrink-0"
                  >
                    {isMember ? (
                      <span className="flex items-center gap-1.5 text-emerald-400">
                        <Check className="size-4" /> Joined
                      </span>
                    ) : (
                      'Join Community'
                    )}
                  </Button>
                </div>
              </div>

              {/* Pinned Announcement */}
              <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 p-4 rounded-xl mb-6 text-xs">
                <Pin className="size-4 shrink-0" />
                <span><strong>Pinned Announcement:</strong> Welcome to c/{community.slug}! Please adhere to guidelines and keep discussions productive.</span>
              </div>

              {/* Navigation Tabs */}
              <div className="flex border-b border-border mb-6">
                <button
                  onClick={() => setActiveTab('feed')}
                  className={`px-4 py-2.5 text-xs font-medium border-b-2 flex items-center gap-2 transition ${
                    activeTab === 'feed' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <MessageSquare className="size-4" /> Feed
                </button>
                <button
                  onClick={() => setActiveTab('members')}
                  className={`px-4 py-2.5 text-xs font-medium border-b-2 flex items-center gap-2 transition ${
                    activeTab === 'members' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Users className="size-4" /> Members ({members.length})
                </button>
                <button
                  onClick={() => setActiveTab('moderation')}
                  className={`px-4 py-2.5 text-xs font-medium border-b-2 flex items-center gap-2 transition ${
                    activeTab === 'moderation' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <ShieldAlert className="size-4" /> Moderation & Analytics
                </button>
              </div>

              {/* Tab Contents */}
              {activeTab === 'feed' && (
                <div className="space-y-4">
                  {feed.length === 0 ? (
                    <div className="border border-dashed border-border rounded-xl p-8 text-center text-xs text-muted-foreground">
                      No posts in this community yet. Be the first to start a conversation!
                    </div>
                  ) : (
                    feed.map((post) => (
                      <div key={post.id || post._id} className="p-4 rounded-xl border border-border bg-card space-y-2">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="font-semibold text-foreground">@{post.profiles?.username || 'developer'}</span>
                          <span>•</span>
                          <span>{new Date(post.created_at || Date.now()).toLocaleDateString()}</span>
                        </div>
                        <p className="text-xs text-foreground/90">{post.content}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'members' && (
                <div className="space-y-3">
                  {members.map((m: any) => (
                    <div key={m.user_id} className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-card">
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-xs">
                          {m.profiles?.username?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div>
                          <div className="text-xs font-semibold">@{m.profiles?.username || 'developer'}</div>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground uppercase font-bold">{m.role || 'member'}</span>
                        </div>
                      </div>
                      {user && m.role === 'member' && (
                        <Button size="sm" variant="ghost" onClick={() => handlePromote(m.user_id)} className="text-xs rounded-xl">
                          Promote to Mod
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'moderation' && (
                <div className="space-y-6">
                  <div className="p-5 rounded-2xl border border-border bg-card space-y-4">
                    <h3 className="text-sm font-bold flex items-center gap-2"><BarChart2 className="size-4 text-primary" /> Community Insights</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-muted/50 rounded-xl text-center">
                        <div className="text-2xl font-bold">{((community.memberCount || 100) + (isMember ? 1 : 0)).toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground mt-1">Total Members</div>
                      </div>
                      <div className="p-4 bg-muted/50 rounded-xl text-center">
                        <div className="text-2xl font-bold">{feed.length}</div>
                        <div className="text-xs text-muted-foreground mt-1">Total Posts</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
        <RightSidebar />
      </div>
    </div>
  )
}
