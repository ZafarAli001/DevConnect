'use client'

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import * as authService from '@/lib/authService'
import { supabase } from '@/lib/supabase'

type User = any

type AuthContextValue = {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, username: string, fullName?: string) => Promise<void>
  logout: () => Promise<void>
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  // Track whether we are already fetching the user to prevent duplicate calls
  const isFetchingRef = useRef(false)

  const loadUser = useCallback(async () => {
    // Guard against concurrent calls
    if (isFetchingRef.current) return
    isFetchingRef.current = true
    setLoading(true)
    try {
      const me = await authService.getCurrentUser()
      setUser(me)
    } catch (e) {
      setUser(null)
    } finally {
      setLoading(false)
      isFetchingRef.current = false
    }
  }, [])

  useEffect(() => {
    // Initial load
    loadUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // Only react to explicit sign-in / sign-out events.
      // Ignoring TOKEN_REFRESHED and INITIAL_SESSION prevents the
      // infinite loop caused by autoRefreshToken + supabase.auth.getUser()
      // triggering yet another TOKEN_REFRESHED event.
      if (event === 'SIGNED_IN') {
        // Use the session data directly to avoid an extra network round-trip
        if (session?.user) {
          setUser((prev: any) => {
            // If we already have user data, don't re-fetch unnecessarily
            if (prev?.id === session.user.id) return prev
            return session.user
          })
          setLoading(false)
        } else {
          loadUser()
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        setLoading(false)
      }
      // TOKEN_REFRESHED, USER_UPDATED, INITIAL_SESSION → intentionally ignored
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [loadUser])

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true)
    try {
      const data = await authService.login(email, password)
      if (data?.user) {
        setUser(data.user)
      } else {
        await loadUser()
      }
    } finally {
      setLoading(false)
    }
  }, [loadUser])

  const register = useCallback(async (email: string, password: string, username: string, fullName?: string) => {
    setLoading(true)
    try {
      const data = await authService.register(email, password, username, fullName)
      if (data?.user) {
        setUser(data.user)
      } else {
        await loadUser()
      }
    } finally {
      setLoading(false)
    }
  }, [loadUser])

  const logout = useCallback(async () => {
    setLoading(true)
    try {
      await authService.logout()
    } finally {
      setUser(null)
      setLoading(false)
      try {
        if (typeof window !== 'undefined') window.location.href = '/login'
      } catch (e) {}
    }
  }, [])

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const token = await authService.refreshToken()
      if (token) {
        await loadUser()
      } else {
        setUser(null)
      }
    } finally {
      setLoading(false)
    }
  }, [loadUser])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}
