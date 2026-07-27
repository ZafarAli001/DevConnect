/**
 * @file supabase.ts
 * @description Supabase client initialization for DevConnect.
 *
 * Exports two clients:
 *  - `supabase`      — The public singleton client used throughout the app.
 *                      Configured with session persistence, auto-refresh, and
 *                      throttled realtime events (5 events/sec) to reduce CPU pressure.
 *  - `supabaseAdmin` — A service-role client for privileged operations (e.g., bypassing
 *                      RLS). Falls back to the regular client if no service role key is
 *                      present, so the app doesn't crash in environments without admin access.
 *
 * @important Never import `supabaseAdmin` in client components or expose the service role
 * key to the browser. It should only be used in server-side code or API routes.
 */

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'placeholder-anon-key'
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

/**
 * Singleton Supabase client for use across the entire frontend app.
 *
 * Configuration notes:
 * - `persistSession: true`  — Stores the session in localStorage for page reloads.
 * - `autoRefreshToken: true` — Silently refreshes the JWT before it expires.
 *   The TOKEN_REFRESHED event is intentionally ignored in auth-provider.tsx to prevent
 *   an infinite re-fetch loop (autoRefresh triggers getUser which triggers TOKEN_REFRESHED).
 * - `detectSessionInUrl: true` — Required for OAuth flows that pass tokens in the URL hash.
 * - `eventsPerSecond: 5` — Throttles realtime channel events to reduce CPU overhead,
 *   especially important in the live messaging and notifications views.
 */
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

/**
 * Admin Supabase client using the service role key.
 *
 * This client bypasses Row Level Security (RLS) and should only be used
 * for trusted server-side operations (e.g., admin user management, seeding).
 *
 * Falls back to the regular `supabase` client when `SUPABASE_SERVICE_ROLE_KEY`
 * is not set, preventing crashes in development environments without admin access.
 * Note: admin-only operations will fail silently in this fallback mode.
 */
export const supabaseAdmin = serviceRoleKey
  ? createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } })
  : supabase
