import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'placeholder-anon-key'
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

// Singleton client — ensures only one instance is created across the app.
// autoRefreshToken is kept true (needed for valid sessions), but we guard
// against TOKEN_REFRESHED events causing re-fetches in auth-provider.tsx.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    // Detect session from URL hash only once on mount, not on every render
    detectSessionInUrl: true,
  },
  realtime: {
    params: {
      // Throttle realtime events to reduce CPU pressure
      eventsPerSecond: 5,
    },
  },
})

// Admin client — only created when service role key is available.
// Falls back to the regular client (read-only admin operations won't work,
// but the app won't crash).
export const supabaseAdmin = serviceRoleKey
  ? createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } })
  : supabase
