import axios from 'axios'

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000'

const instance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  // Timeout to prevent hanging requests from blocking the browser
  timeout: 8000,
})

let isRefreshing = false
let failedQueue: Array<{
  resolve: (value?: unknown) => void
  reject: (err: any) => void
  config: any
}> = []

function processQueue(error: any, token: string | null = null) {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error)
    else prom.resolve(token)
  })
  failedQueue = []
}

instance.interceptors.request.use(
  (config) => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
      if (token && config && config.headers) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch (e) {
      // ignore storage errors
    }
    return config
  },
  (error) => Promise.reject(error),
)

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
        // Clear tokens but DO NOT redirect — let the component handle auth state
        // Redirecting here causes a loop when auth state changes trigger more requests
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
