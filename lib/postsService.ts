import { supabase } from './supabase'
import axios from './axios'
import { posts as defaultPosts, Post } from './data'

const LOCAL_POSTS_KEY = 'devconnect_local_posts'
const LOCAL_COMMENTS_KEY = 'devconnect_post_comments'

function getLocalPosts(): Post[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(LOCAL_POSTS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (e) {
    return []
  }
}

function saveLocalPost(post: Post) {
  if (typeof window === 'undefined') return
  try {
    const existing = getLocalPosts()
    const updated = [post, ...existing]
    localStorage.setItem(LOCAL_POSTS_KEY, JSON.stringify(updated))
  } catch (e) {}
}

export function getLocalComments(postId: string): any[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(LOCAL_COMMENTS_KEY)
    const allComments = raw ? JSON.parse(raw) : {}
    return allComments[postId] || []
  } catch (e) {
    return []
  }
}

export function saveLocalComment(postId: string, comment: any) {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(LOCAL_COMMENTS_KEY)
    const allComments = raw ? JSON.parse(raw) : {}
    const postComments = allComments[postId] || []
    allComments[postId] = [...postComments, comment]
    localStorage.setItem(LOCAL_COMMENTS_KEY, JSON.stringify(allComments))
  } catch (e) {}
}

export async function getPosts(page = 1, limit = 10) {
  const localPosts = page === 1 ? getLocalPosts() : []
  let remotePosts: Post[] = []

  try {
    const from = (page - 1) * limit
    const to = from + limit - 1

    const { data, error } = await supabase
      .from('posts')
      .select('*, profiles(id, username, full_name, avatar_url)')
      .order('created_at', { ascending: false })
      .range(from, to)

    if (!error && data && data.length > 0) {
      remotePosts = data.map((item: any) => ({
        id: item.id,
        author: {
          id: item.profiles?.id || item.author_id,
          name: item.profiles?.full_name || item.profiles?.username || 'Developer',
          username: item.profiles?.username || 'developer',
          avatar: item.profiles?.avatar_url || '',
          verified: true,
        },
        time: new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        content: item.content,
        code: item.code_snippet ? { code: item.code_snippet, language: item.language || 'typescript', filename: 'snippet.ts' } : undefined,
        attachment: item.media_url ? { type: 'image', src: item.media_url, alt: 'Uploaded image' } : undefined,
        tags: item.tags || [],
        likes: item.likes_count || 0,
        comments: item.comments_count || 0,
        reposts: 0,
      }))
    }
  } catch (err) {}

  if (remotePosts.length === 0) {
    try {
      const resp = await axios.get('/posts', { params: { page, limit } })
      const resPosts = resp.data?.data?.posts ?? resp.data?.posts ?? (Array.isArray(resp.data) ? resp.data : [])
      if (Array.isArray(resPosts) && resPosts.length > 0) {
        remotePosts = resPosts
      }
    } catch (err) {}
  }

  if (remotePosts.length === 0) {
    remotePosts = defaultPosts
  }

  // Deduplicate and combine local + remote posts
  const combined = [...localPosts, ...remotePosts]
  const seen = new Set()
  return combined.filter((p) => {
    if (seen.has(p.id)) return false
    seen.add(p.id)
    return true
  })
}

export async function getPost(id: string) {
  const localList = getLocalPosts()
  const localMatch = localList.find((p) => p.id === id)
  if (localMatch) return localMatch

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
          avatar: data.profiles?.avatar_url || '',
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

export async function createPost(
  payload: { content: string; code_snippet?: string; language?: string; tags?: string[]; mediaUrls?: string[] },
  userOverride?: any
) {
  let createdPost: Post | null = null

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
          media_url: payload.mediaUrls?.[0] || null,
        })
        .select('*, profiles(*)')
        .single()

      if (!error && data) {
        createdPost = {
          id: data.id,
          author: {
            id: user.id,
            name: data.profiles?.full_name || data.profiles?.username || user.email?.split('@')[0] || 'Developer',
            username: data.profiles?.username || 'developer',
            avatar: data.profiles?.avatar_url || '',
            verified: true,
          },
          time: 'Just now',
          content: data.content,
          code: data.code_snippet ? { code: data.code_snippet, language: data.language || 'typescript', filename: 'snippet.ts' } : undefined,
          attachment: payload.mediaUrls?.[0] ? { type: 'image', src: payload.mediaUrls[0], alt: 'Attached image' } : undefined,
          tags: payload.tags || [],
          likes: 0,
          comments: 0,
          reposts: 0,
        }
      }
    }
  } catch (err) {}

  if (!createdPost) {
    try {
      const resp = await axios.post('/posts', payload)
      if (resp.data?.id) createdPost = resp.data
    } catch (err) {}
  }

  // Fallback to locally stored post with logged-in user profile or passed userOverride
  if (!createdPost) {
    const authorName = userOverride?.full_name || userOverride?.name || userOverride?.username || 'You'
    const authorUsername = userOverride?.username || 'user'
    const authorAvatar = userOverride?.avatar_url || userOverride?.avatar || ''

    createdPost = {
      id: `local_${Date.now()}`,
      author: {
        name: authorName,
        username: authorUsername,
        avatar: authorAvatar,
        verified: true,
      },
      time: 'Just now',
      content: payload.content,
      attachment: payload.mediaUrls?.[0] ? { type: 'image', src: payload.mediaUrls[0], alt: 'Attached image' } : undefined,
      tags: payload.tags || [],
      likes: 0,
      comments: 0,
      reposts: 0,
    }
  }

  // Save in local storage so it persists across refreshes
  saveLocalPost(createdPost)

  return createdPost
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
