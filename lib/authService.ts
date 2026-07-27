import { supabase } from './supabase'
import axios from './axios'

export type AuthUser = {
  id: string
  email?: string
  username?: string
  full_name?: string
  avatar_url?: string
  bio?: string
}

export async function register(email: string, password: string, username: string, fullName?: string) {
  // 1. Primary: Supabase Auth
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          full_name: fullName || username,
        },
      },
    })
    if (error) throw error

    if (data.user) {
      // Ensure public profile exists
      await supabase.from('profiles').upsert({
        id: data.user.id,
        username,
        full_name: fullName || username,
        updated_at: new Date().toISOString(),
      })
      return { user: data.user, session: data.session }
    }
  } catch (supabaseErr: any) {
    // Fallback to Express backend if configured
    try {
      const resp = await axios.post('/auth/register', { email, password, username, name: fullName })
      return resp.data
    } catch (apiErr) {
      throw new Error(supabaseErr?.message || 'Failed to register account')
    }
  }
}

export async function login(email: string, password: string) {
  // 1. Primary: Supabase Auth
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error

    if (data.user) {
      // Fetch user profile metadata
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single()

      const userObj = {
        ...data.user,
        ...(profile || {}),
        name: profile?.full_name || profile?.username || data.user.email?.split('@')[0],
        avatar: profile?.avatar_url || '/avatars/dev-1.png',
      }
      return { user: userObj, session: data.session }
    }
  } catch (supabaseErr: any) {
    // Fallback: Express Backend
    try {
      const resp = await axios.post('/auth/login', { email, password })
      const data = resp.data
      if (typeof window !== 'undefined' && data?.accessToken) {
        localStorage.setItem('accessToken', data.accessToken)
      }
      return data
    } catch (apiErr) {
      throw new Error(supabaseErr?.message || 'Invalid login credentials')
    }
  }
}

export async function logout() {
  try {
    await supabase.auth.signOut()
  } catch (e) {}
  try {
    await axios.post('/auth/logout')
  } catch (e) {}
  try {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken')
    }
  } catch (e) {}
}

// Simple in-memory cache for getCurrentUser — prevents multiple calls
// within a short window from all hitting the network simultaneously.
let _cachedUser: any = null
let _cacheExpiry = 0
const CACHE_TTL_MS = 30_000 // 30 seconds

export async function getCurrentUser() {
  const now = Date.now()
  if (_cachedUser !== null && now < _cacheExpiry) {
    return _cachedUser
  }

  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      const result = {
        ...user,
        ...(profile || {}),
        name: profile?.full_name || profile?.username || user.email?.split('@')[0],
        avatar: profile?.avatar_url || '/avatars/dev-1.png',
      }
      _cachedUser = result
      _cacheExpiry = now + CACHE_TTL_MS
      return result
    }
  } catch (e) {}

  // Only try the backend fallback if there's a token present —
  // avoids a guaranteed-to-fail network call when no session exists.
  const hasToken =
    typeof window !== 'undefined' && !!localStorage.getItem('accessToken')

  if (hasToken) {
    try {
      const resp = await axios.get('/auth/me')
      if (resp.data?.data?.user || resp.data?.user) {
        const result = resp.data?.data?.user || resp.data?.user
        _cachedUser = result
        _cacheExpiry = now + CACHE_TTL_MS
        return result
      }
    } catch (e) {}
  }

  _cachedUser = null
  _cacheExpiry = 0
  return null
}

// Call this when the user logs out so the cache is invalidated
export function clearUserCache() {
  _cachedUser = null
  _cacheExpiry = 0
}

export async function refreshToken(): Promise<string | null> {
  try {
    const { data: { session } } = await supabase.auth.getSession()
    if (session) return session.access_token
  } catch (e) {}

  const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000'
  try {
    const r = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(5000),
    })
    if (!r.ok) return null
    const data = await r.json()
    const token = data.accessToken
    if (token && typeof window !== 'undefined') {
      localStorage.setItem('accessToken', token)
      return token
    }
    return null
  } catch (e) {
    return null
  }
}
