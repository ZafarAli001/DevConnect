/**
 * @file authService.ts
 * @description Authentication service for DevConnect.
 *
 * Provides all authentication operations (register, login, logout, session
 * management) using a Supabase-first strategy with an Express.js fallback.
 *
 * ## Strategy
 * Each function attempts Supabase Auth first. If Supabase is unavailable or
 * returns an error, the function falls back to the Express REST API at
 * `NEXT_PUBLIC_API_BASE_URL`. This ensures the app functions in environments
 * that use either backend.
 *
 * ## Session Cache
 * `getCurrentUser` uses a 30-second in-memory cache (`_cachedUser`) to prevent
 * redundant network requests during rapid re-renders. Call `clearUserCache()`
 * on logout to invalidate it immediately.
 */

import { supabase } from './supabase'
import axios from './axios'

/**
 * Represents the authenticated user object exposed throughout the application.
 * Extended with profile fields from the `profiles` table beyond Supabase's base auth.user.
 */
export type AuthUser = {
  id: string
  email?: string
  username?: string
  full_name?: string
  avatar_url?: string
  bio?: string
}

/**
 * Registers a new user account.
 *
 * 1. Creates the Supabase Auth user via `supabase.auth.signUp`.
 * 2. Upserts a matching row in `public.profiles` with `username` and `full_name`.
 * 3. Falls back to `POST /auth/register` on the Express API if Supabase fails.
 *
 * @param email    - The user's email address.
 * @param password - The user's chosen password (min 6 chars enforced by Supabase).
 * @param username - Unique username (stored in `profiles.username`).
 * @param fullName - Optional display name. Defaults to `username` if omitted.
 * @returns        An object containing `{ user, session }` on success.
 * @throws         An error with a human-readable message if both backends fail.
 */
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
      // Ensure public profile exists — upsert is safe if a trigger already created the row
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

/**
 * Authenticates an existing user with email and password.
 *
 * 1. Signs in via Supabase Auth and fetches the extended profile from `public.profiles`.
 * 2. Returns a merged user object: Supabase auth fields + profile fields (avatar, bio, etc.).
 * 3. Falls back to `POST /auth/login` on the Express API, storing the returned JWT in
 *    `localStorage` for subsequent Axios requests.
 *
 * @param email    - The user's registered email address.
 * @param password - The user's password.
 * @returns        An object containing `{ user, session }` on success.
 * @throws         An error with a human-readable message if both backends fail.
 */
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
      // Store the JWT so the Axios interceptor can attach it to future requests
      if (typeof window !== 'undefined' && data?.accessToken) {
        localStorage.setItem('accessToken', data.accessToken)
      }
      return data
    } catch (apiErr) {
      throw new Error(supabaseErr?.message || 'Invalid login credentials')
    }
  }
}

/**
 * Signs out the current user from all backends.
 *
 * Attempts all three cleanup operations independently so that one failure
 * does not block the others:
 * 1. Supabase Auth sign-out (revokes server-side session)
 * 2. Express API logout (clears the HTTP-only refresh cookie)
 * 3. `localStorage` cleanup (removes the stored access token)
 */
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

// ─── Session Cache ────────────────────────────────────────────────────────────

/**
 * In-memory cache for the currently authenticated user.
 * Prevents multiple concurrent callers (e.g., multiple components mounting at
 * the same time) from all hitting the network in parallel.
 */
let _cachedUser: any = null
let _cacheExpiry = 0
/** Cache time-to-live: 30 seconds. Balances freshness vs. network overhead. */
const CACHE_TTL_MS = 30_000

/**
 * Returns the currently authenticated user, merged with their `profiles` row.
 *
 * Result is cached for 30 seconds to prevent redundant network round-trips
 * during rapid component re-renders (e.g., AuthProvider + page + child all
 * mounting simultaneously).
 *
 * Resolution order:
 * 1. In-memory cache (if not expired)
 * 2. `supabase.auth.getUser()` + `profiles` table lookup
 * 3. Express `GET /auth/me` (only if an `accessToken` exists in localStorage
 *    — avoids a guaranteed-to-fail request when no session is present)
 * 4. Returns `null` if unauthenticated or all sources fail
 *
 * @returns The authenticated user object, or `null` if not logged in.
 */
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

/**
 * Invalidates the `getCurrentUser` in-memory cache.
 *
 * Must be called after logout so that subsequent calls to `getCurrentUser`
 * perform a fresh network request rather than returning a stale user object.
 */
export function clearUserCache() {
  _cachedUser = null
  _cacheExpiry = 0
}

/**
 * Attempts to obtain a fresh access token.
 *
 * 1. Tries the Supabase session (returns the existing access token if valid).
 * 2. Falls back to `POST /auth/refresh` on the Express API (which reads an
 *    HTTP-only refresh cookie). Stores the new token in `localStorage` on success.
 * 3. Returns `null` if no valid session can be obtained (user must re-login).
 *
 * @returns The access token string, or `null` on failure.
 */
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
      // Fail fast if the backend is unavailable — don't block the UI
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
