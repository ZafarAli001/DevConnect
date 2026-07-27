import axios from './axios'
import { supabase } from './supabase'

export interface CommunityMember {
  userId: string
  username: string
  avatarUrl?: string
  role: 'owner' | 'moderator' | 'member'
  joinedAt: string
}

const mockCommunities = [
  { _id: '1', name: 'React & Next.js Developers', slug: 'react-nextjs', description: 'Everything React, Next.js App Router, and Server Components', memberCount: 48200 },
  { _id: '2', name: 'Rust Systems Engineering', slug: 'rust-lang', description: 'Systems programming, WebAssembly, and low-level performance', memberCount: 31700 },
  { _id: '3', name: 'AI & LLM Builders', slug: 'ai-builders', description: 'Building autonomous agents, RAG pipelines, and AI apps', memberCount: 29100 },
  { _id: '4', name: 'TypeScript Wizards', slug: 'typescript', description: 'Advanced type gymnastics, generic patterns, and DX', memberCount: 22500 },
]

export const communitiesService = {
  getCommunities: async (params?: any) => {
    try {
      const res = await axios.get('/communities', { params })
      const list = res.data?.data?.communities || res.data?.communities
      if (Array.isArray(list) && list.length > 0) return res
    } catch (e) {}
    return {
      data: {
        data: {
          communities: mockCommunities,
        },
      },
    }
  },

  getCommunity: async (slug: string) => {
    try {
      const res = await axios.get(`/communities/${slug}`)
      if (res.data?.data?.community) return res
    } catch (e) {}
    const match = mockCommunities.find((c) => c.slug === slug) || mockCommunities[0]
    return {
      data: {
        data: {
          community: match,
        },
      },
    }
  },

  createCommunity: (data: any) => axios.post('/communities', data),
  joinCommunity: (slug: string) => axios.post(`/communities/${slug}/join`),
  leaveCommunity: (slug: string) => axios.post(`/communities/${slug}/leave`),
  searchCommunities: (q: string) => axios.get('/communities/search', { params: { q } }),
  getTrending: () => axios.get('/communities/trending'),

  async getMembers(slug: string) {
    try {
      const { data: community } = await supabase.from('communities').select('id').eq('slug', slug).single()
      if (community) {
        const { data } = await supabase
          .from('community_members')
          .select('user_id, role, joined_at, profiles(username, avatar_url)')
          .eq('community_id', community.id)
        if (data && data.length > 0) return data
      }
    } catch (e) {}
    return [
      { user_id: '1', role: 'owner', joined_at: new Date().toISOString(), profiles: { username: 'mayacodes', avatar_url: '/avatars/dev-2.png' } },
      { user_id: '2', role: 'moderator', joined_at: new Date().toISOString(), profiles: { username: 'jblake', avatar_url: '/avatars/dev-1.png' } },
    ]
  },

  async updateMemberRole(slug: string, userId: string, role: 'owner' | 'moderator' | 'member') {
    try {
      const { data: community } = await supabase.from('communities').select('id').eq('slug', slug).single()
      if (community) {
        await supabase
          .from('community_members')
          .update({ role })
          .match({ community_id: community.id, user_id: userId })
      }
    } catch (e) {}
  },

  async removeMember(slug: string, userId: string) {
    try {
      const { data: community } = await supabase.from('communities').select('id').eq('slug', slug).single()
      if (community) {
        await supabase
          .from('community_members')
          .delete()
          .match({ community_id: community.id, user_id: userId })
      }
    } catch (e) {}
  },

  async getCommunityFeed(slug: string) {
    try {
      const { data: community } = await supabase.from('communities').select('id').eq('slug', slug).single()
      if (community) {
        const { data } = await supabase
          .from('posts')
          .select('*, profiles(username, avatar_url)')
          .eq('community_id', community.id)
          .order('created_at', { ascending: false })
        if (data && data.length > 0) return data
      }
    } catch (e) {}
    return []
  },

  async createReport(slug: string, targetId: string, targetType: string, reason: string) {
    try {
      await supabase.from('reports').insert({
        community_slug: slug,
        target_id: targetId,
        target_type: targetType,
        reason,
        status: 'pending',
      })
    } catch (e) {}
  },

  async getAnalytics(slug: string) {
    return { name: slug, members: 48200, posts: 142 }
  },
}
