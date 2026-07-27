# Environment Setup Guide

This document lists all environment variables required for running DevConnect locally and in production.

| Variable Name | Purpose | Where Used | Default / Fallback | Expected Format | Status |
|---|---|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase API Endpoint URL | `lib/supabase.ts` | `https://ztocqldpozfentbzgclb.supabase.co` | `https://<ref>.supabase.co` | Active |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public client API key for Supabase queries & Auth | `lib/supabase.ts` | Configured in `.env.local` | JWT / Key string | Active |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Alias for Supabase client key | `lib/supabase.ts` | Configured in `.env.local` | Key string | Active |
| `NEXT_PUBLIC_API_BASE_URL` | Base URL for Express API server | `lib/axios.ts`, `lib/authService.ts` | `http://localhost:4000` | URL string | Active |
| `SUPABASE_SERVICE_ROLE_KEY` | Admin role key for server-side operations | `lib/supabase.ts` | Empty string (falls back to client key) | Secret Key string | Optional |

---

## Local Setup Instructions

1. Copy `.env.example` to `.env.local` if creating a new environment:
   ```bash
   cp .env.example .env.local
   ```

2. Ensure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are populated with your Supabase instance credentials.

3. Verify connection by running:
   ```bash
   npm run dev
   ```
