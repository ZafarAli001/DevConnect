'use client'

import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import axios from '@/lib/axios'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/components/auth-provider'
import { communitiesService } from '@/lib/communitiesService'
import { Users, ShieldAlert, Pin, BarChart2, MessageSquare } from 'lucide-react'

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
    const fetchCommunityData = async () => {
      try {
        const res = await axios.get(`/communities/${slug}`)
        const data = res.data?.data?.community || {
          name: slug,
          slug,
          description: 'Community for developers',
          memberCount: 1,
          rules: ['Be respectful', 'No spam'],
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

  const handleJoin = async () => {
    try {
      await axios.post(`/communities/${slug}/join`)
      setIsMember(true)
      if (community) {
        setCommunity({ ...community, memberCount: (community.memberCount || 0) + 1 })
      }
    } catch (err) {
      console.error('Failed to join community:', err)
    }
  }

  const handleLeave = async () => {
    try {
      await axios.post(`/communities/${slug}/leave`)
      setIsMember(false)
      if (community) {
        setCommunity({ ...community, memberCount: Math.max(0, (community.memberCount || 1) - 1) })
      }
    } catch (err) {
      console.error('Failed to leave community:', err)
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

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-4xl mx-auto space-y-4 animate-pulse">
          <div className="h-10 bg-muted rounded w-1/3"></div>
          <div className="h-4 bg-muted rounded w-2/3"></div>
          <div className="h-48 bg-muted rounded"></div>
        </div>
      </div>
    )
  }

  if (!community) {
    return <div className="flex justify-center py-20 text-muted-foreground">Community not found</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Banner Header */}
        <div className="relative rounded-2xl bg-gradient-to-r from-primary/20 to-primary/5 p-6 mb-8 border border-border">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-xl">
                  {community.name?.[0]?.toUpperCase() || 'C'}
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">{community.name}</h1>
                  <span className="text-xs text-muted-foreground">r/{community.slug}</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground max-w-xl mb-4">{community.description}</p>
              <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
                <span className="flex items-center gap-1"><Users className="size-4" /> {community.memberCount || 0} Members</span>
              </div>
            </div>

            {user && (
              <div>
                {isMember ? (
                  <Button variant="outline" onClick={handleLeave} className="rounded-xl">Leave Community</Button>
                ) : (
                  <Button onClick={handleJoin} className="rounded-xl">Join Community</Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Pinned Announcement */}
        <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 p-4 rounded-xl mb-6 text-sm">
          <Pin className="size-5 shrink-0" />
          <span><strong>Pinned Announcement:</strong> Welcome to r/{community.slug}! Please read community rules before posting.</span>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-border mb-6">
          <button
            onClick={() => setActiveTab('feed')}
            className={`px-4 py-2 text-sm font-medium border-b-2 flex items-center gap-2 ${
              activeTab === 'feed' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <MessageSquare className="size-4" /> Feed
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`px-4 py-2 text-sm font-medium border-b-2 flex items-center gap-2 ${
              activeTab === 'members' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Users className="size-4" /> Members ({members.length})
          </button>
          <button
            onClick={() => setActiveTab('moderation')}
            className={`px-4 py-2 text-sm font-medium border-b-2 flex items-center gap-2 ${
              activeTab === 'moderation' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <ShieldAlert className="size-4" /> Moderation & Analytics
          </button>
        </div>

        {/* Tab Contents */}
        {activeTab === 'feed' && (
          <div className="space-y-4">
            {feed.length === 0 ? (
              <div className="border border-dashed border-border rounded-xl p-8 text-center text-muted-foreground">
                No posts in this community yet. Be the first to start a conversation!
              </div>
            ) : (
              feed.map((post) => (
                <div key={post.id || post._id} className="p-4 rounded-xl border border-border bg-card space-y-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">@{post.profiles?.username || 'user'}</span>
                    <span>•</span>
                    <span>{new Date(post.created_at || Date.now()).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm">{post.content}</p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'members' && (
          <div className="space-y-3">
            {members.length === 0 ? (
              <div className="text-sm text-muted-foreground">No registered members listed.</div>
            ) : (
              members.map((m: any) => (
                <div key={m.user_id} className="flex items-center justify-between p-3 rounded-xl border border-border bg-card">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded-full bg-muted flex items-center justify-center font-bold text-xs">
                      {m.profiles?.username?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div>
                      <div className="text-sm font-semibold">@{m.profiles?.username || 'user'}</div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground uppercase font-bold">{m.role || 'member'}</span>
                    </div>
                  </div>
                  {user && m.role === 'member' && (
                    <Button size="sm" variant="ghost" onClick={() => handlePromote(m.user_id)}>
                      Promote to Mod
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'moderation' && (
          <div className="space-y-6">
            <div className="p-4 rounded-xl border border-border bg-card space-y-4">
              <h3 className="text-sm font-bold flex items-center gap-2"><BarChart2 className="size-4" /> Community Insights</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-muted rounded-lg text-center">
                  <div className="text-2xl font-bold">{community.memberCount || members.length || 1}</div>
                  <div className="text-xs text-muted-foreground">Total Members</div>
                </div>
                <div className="p-3 bg-muted rounded-lg text-center">
                  <div className="text-2xl font-bold">{feed.length}</div>
                  <div className="text-xs text-muted-foreground">Total Posts</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
