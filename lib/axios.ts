/**
 * @file axios.ts
 * @description Configured Axios instance for DevConnect's Express fallback API.
 *
 * This module exports a pre-configured Axios instance that handles:
 *  - **Base URL**: Points to the Express server (`NEXT_PUBLIC_API_BASE_URL`,
 *    default `http://localhost:4000`).
 *  - **Auth injection**: Automatically attaches `Authorization: Bearer <token>`
 *    from `localStorage` on every outgoing request.
 *  - **Token refresh**: On a `401` response, attempts a silent token refresh via
 *    `POST /auth/refresh`. All requests that fail during the refresh are queued
 *    and retried with the new token once refresh completes.
 *  - **Request timeout**: 8-second timeout prevents hanging requests from
 *    indefinitely blocking the browser.
 *
 * ## Token Refresh Flow
 * ```
 * Request → 401 → [isRefreshing?]
 *                      │ Yes → queue request → wait for refresh
 *                      │ No  → set isRefreshing=true
 *                              → POST /auth/refresh
 *                              → success: retry all queued requests with new token
 *                              → failure: clear token, reject all queued requests
 * ```
 *
 * @note Auth endpoints (`/auth/*`) are excluded from the refresh retry loop to
 * prevent infinite loops when the backend itself is unavailable.
 */

import axios from 'axios'

/** Base URL of the Express.js fallback API. */
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000'

const instance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  // Timeout to prevent hanging requests from blocking the browser
  timeout: 8000,
})

// ─── Token Refresh Queue ──────────────────────────────────────────────────────

/**
 * Flag indicating a token refresh request is currently in flight.
 * Prevents multiple simultaneous refresh calls.
 */
let isRefreshing = false

/**
 * Queue of requests that received a 401 while a token refresh was in progress.
 * Each entry holds resolve/reject callbacks and the original request config,
 * allowing them to be retried or rejected once the refresh settles.
 */
let failedQueue: Array<{
  resolve: (value?: unknown) => void
  reject: (err: any) => void
  config: any
}> = []

/**
 * Drains the failed request queue after a token refresh attempt.
 *
 * @param error - If set, all queued requests are rejected with this error.
 * @param token - If set (no error), all queued requests are resolved with the new token
 *                so their callers can retry with the updated Authorization header.
 */
function processQueue(error: any, token: string | null = null) {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error)
    else prom.resolve(token)
  })
  failedQueue = []
}

// ─── Request Interceptor ──────────────────────────────────────────────────────

/**
 * Attaches the JWT access token from localStorage to every outgoing request
 * as an `Authorization: Bearer <token>` header.
 *
 * Reads from localStorage on every request (rather than at module init) to
 * always use the most recently refreshed token.
 */
instance.interceptors.request.use(
  (config) => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
      if (token && config && config.headers) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch (e) {
      // ignore storage errors (e.g., private browsing restrictions)
    }
    return config
  },
  (error) => Promise.reject(error),
)

// ─── Response Interceptor ─────────────────────────────────────────────────────

/**
 * Handles 401 Unauthorized responses with an automatic token refresh and retry.
 *
 * Behaviour:
 * - Auth endpoints (`/auth/*`) are never retried to avoid redirect loops.
 * - Each request is only retried once (`_retry` flag).
 * - Concurrent requests that 401 during a refresh are queued and replayed.
 * - If refresh fails, all queued requests are rejected and localStorage is cleared.
 *   The component (not this interceptor) is responsible for redirecting to /login.
 */
instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    if (!originalRequest) return Promise.reject(error)

    const status = error.response ? error.response.status : null

    // Only attempt token refresh for 401 errors, and never for auth endpoints
    // to prevent infinite loops when the backend is unavailable
    const isAuthEndpoint = originalRequest.url?.includes('/auth/')
    if (status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      if (isRefreshing) {
        // Another refresh is already in-flight — queue this request and
        // replay it with the new token once refresh settles.
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject, config: originalRequest })
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`
            }
            return instance(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const refreshResp = await fetch(`${BASE_URL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          // Short timeout for refresh — if backend is down, fail fast
          signal: AbortSignal.timeout(5000),
        })
        if (!refreshResp.ok) throw new Error('Failed to refresh token')
        const data = await refreshResp.json()
        const newToken = data.accessToken
        if (newToken) {
          try {
            localStorage.setItem('accessToken', newToken)
          } catch (e) {
            // ignore storage errors
          }
          processQueue(null, newToken)
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`
          }
          return instance(originalRequest)
        }
        throw new Error('No token returned')
      } catch (err) {
        processQueue(err, null)
        // Clear tokens but DO NOT redirect — let the component handle auth state.
        // Redirecting here causes a loop when auth state changes trigger more requests.
        try {
          localStorage.removeItem('accessToken')
        } catch (e) {}
        return Promise.reject(err)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)

export default instance
