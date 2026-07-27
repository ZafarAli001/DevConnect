import { supabase } from './supabase'
import axios from './axios'
import { posts as defaultPosts } from './data'

export async function getPosts(page = 1, limit = 10) {
  try {
    const from = (page - 1) * limit
    const to = from + limit - 1

    const { data, error } = await supabase
      .from('posts')
      .select('*, profiles(id, username, full_name, avatar_url)')
      .order('created_at', { ascending: false })
      .range(from, to)

    if (!error && data && data.length > 0) {
      return data.map((item: any) => ({
        id: item.id,
        author: {
          id: item.profiles?.id || item.author_id,
          name: item.profiles?.full_name || item.profiles?.username || 'Developer',
          username: item.profiles?.username || 'developer',
          avatar: item.profiles?.avatar_url || '/avatars/dev-1.png',
          verified: true,
        },
        time: new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        content: item.content,
        code: item.code_snippet ? { code: item.code_snippet, language: item.language || 'typescript', filename: 'snippet.ts' } : undefined,
        tags: [],
        likes: item.likes_count || 0,
        comments: item.comments_count || 0,
        reposts: 0,
      }))
    }
  } catch (err) {}

  // Fallback to Express backend
  try {
    const resp = await axios.get('/posts', { params: { page, limit } })
    const resPosts = resp.data?.data?.posts ?? resp.data?.posts ?? (Array.isArray(resp.data) ? resp.data : [])
    if (Array.isArray(resPosts) && resPosts.length > 0) {
      return resPosts
    }
  } catch (err) {}

  return defaultPosts
}

export async function getPost(id: string) {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('*, profiles(*)')
      .eq('id', id)
      .single()

    if (!error && data) {
      return {
        id: data.id,
        author: {
          name: data.profiles?.full_name || data.profiles?.username || 'Developer',
          username: data.profiles?.username || 'developer',
          avatar: data.profiles?.avatar_url || '/avatars/dev-1.png',
          verified: true,
        },
        time: new Date(data.created_at).toLocaleDateString(),
        content: data.content,
        likes: data.likes_count || 0,
        comments: data.comments_count || 0,
      }
    }
  } catch (err) {}

  try {
    const resp = await axios.get(`/posts/${id}`)
    return resp.data
  } catch (err) {
    return defaultPosts.find((p) => p.id === id) || defaultPosts[0]
  }
}

export async function createPost(payload: { content: string; code_snippet?: string; language?: string; tags?: string[] }) {
  try {
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data, error } = await supabase
        .from('posts')
        .insert({
          author_id: user.id,
          content: payload.content,
          code_snippet: payload.code_snippet || null,
          language: payload.language || null,
        })
        .select('*, profiles(*)')
        .single()

      if (!error && data) {
        return {
          id: data.id,
          author: {
            id: user.id,
            name: data.profiles?.full_name || data.profiles?.username || user.email?.split('@')[0],
            username: data.profiles?.username || 'developer',
            avatar: data.profiles?.avatar_url || '/avatars/dev-1.png',
            verified: true,
          },
          time: 'Just now',
          content: data.content,
          code: data.code_snippet ? { code: data.code_snippet, language: data.language || 'typescript', filename: 'snippet.ts' } : undefined,
          tags: payload.tags || [],
          likes: 0,
          comments: 0,
          reposts: 0,
        }
      }
    }
  } catch (err) {}

  try {
    const resp = await axios.post('/posts', payload)
    return resp.data
  } catch (err) {
    return {
      id: Date.now().toString(),
      author: { name: 'Alex Rivera', username: 'alexrivera', avatar: '/avatars/dev-5.png', verified: true },
      time: 'Just now',
      content: payload.content,
      tags: payload.tags || [],
      likes: 0,
      comments: 0,
      reposts: 0,
    }
  }
}

export async function toggleLikePost(postId: string) {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: existing } = await supabase
        .from('likes')
        .select('*')
        .eq('user_id', user.id)
        .eq('post_id', postId)

      if (existing && existing.length > 0) {
        await supabase.from('likes').delete().match({ user_id: user.id, post_id: postId })
      } else {
        await supabase.from('likes').insert({ user_id: user.id, post_id: postId })
      }
    }
  } catch (e) {}
}
