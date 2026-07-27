/**
 * @file server.js
 * @description Express.js server entry point for DevConnect's fallback REST API.
 *
 * This server acts as a secondary data layer when Supabase is unavailable or
 * not configured. The Next.js frontend (`lib/*.ts` services) will hit this
 * server only after Supabase fails.
 *
 * ## Architecture
 * ```
 * start()
 *  ├── Express app setup (middleware)
 *  │    ├── helmet          — HTTP security headers
 *  │    ├── bodyParser      — JSON + URL-encoded body parsing
 *  │    ├── cookieParser    — HTTP-only cookie support (refresh tokens)
 *  │    ├── cors            — Cross-origin requests from the Next.js origin
 *  │    ├── JWT middleware  — Extracts & verifies Bearer token → req.user
 *  │    └── rateLimit       — 200 requests per 15-minute window
 *  ├── Route mounting (all at root paths, no /api prefix)
 *  ├── DB connection + seed
 *  └── Error handler
 * ```
 *
 * ## Route Mounting Note
 * Routes are mounted at root paths (e.g., `/posts`, `/communities`) rather than
 * under `/api/*`. The Axios instance in `lib/axios.ts` points directly to this
 * server's base URL, so no prefix is needed. Previously routes were double-mounted
 * at both `/api/*` and `/*`, which doubled Express router matching overhead.
 *
 * ## Running
 * ```bash
 * cd server
 * npm run dev    # nodemon — auto-restarts on file changes
 * npm start      # node   — production
 * ```
 * Default port: `4000` (override with `PORT` environment variable).
 */

const express = require('express')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const bodyParser = require('body-parser')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const { connectDB, FRONTEND_ORIGIN, PORT } = require('./config')
const communitiesRoutes = require('./routes/communities')
const authRoutes = require('./routes/auth')
const postsRoutes = require('./routes/posts')
const exploreRoutes = require('./routes/explore')
const { seedIfEmpty } = require('./seed')
const errorHandler = require('./middleware/errorHandler')
const jwt = require('jsonwebtoken')
const { JWT_SECRET } = require('./config')

/**
 * Bootstraps and starts the Express server.
 *
 * Async to support `await connectDB()` and `await seedIfEmpty()`.
 * Any unhandled startup error exits the process with code 1.
 */
async function start() {
  const app = express()

  // ─── Security & Parsing Middleware ─────────────────────────────────────────

  /** Sets secure HTTP headers (X-Content-Type-Options, X-Frame-Options, etc.) */
  app.use(helmet())
  app.use(bodyParser.json())
  app.use(bodyParser.urlencoded({ extended: true }))
  /** Parses the `Cookie` header — required to read the HTTP-only refresh token cookie. */
  app.use(cookieParser())
  /**
   * CORS configuration: only allow requests from the configured frontend origin.
   * `credentials: true` is required to send/receive cookies cross-origin.
   */
  app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }))

  // ─── JWT Authentication Middleware ─────────────────────────────────────────

  /**
   * Global JWT extraction middleware.
   *
   * Extracts the Bearer token from the `Authorization` header and verifies it.
   * On success, attaches `req.user = { id, email, role }` for use in route handlers.
   * On failure (invalid/expired token), the request proceeds unauthenticated —
   * individual route handlers or guards are responsible for rejecting unauthorized access.
   */
  app.use((req, res, next) => {
    const auth = req.headers['authorization']
    if (auth && auth.startsWith('Bearer ')) {
      const token = auth.split(' ')[1]
      try {
        const payload = jwt.verify(token, JWT_SECRET)
        req.user = { id: payload.sub, email: payload.email, role: payload.role }
      } catch (err) {
        // invalid token: ignore — user remains unauthenticated
      }
    }
    next()
  })

  // ─── Rate Limiting ──────────────────────────────────────────────────────────

  /**
   * Global rate limiter: 200 requests per 15-minute sliding window.
   * Applied after auth middleware so rate limits are per-IP (not per-user).
   * Adjust `max` or add per-route limiters for sensitive endpoints (e.g., /auth/login).
   */
  app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }))

  // ─── Route Registration ─────────────────────────────────────────────────────

  // Load route modules lazily (after middleware) to avoid circular dependency issues
  const interactions = require('./routes/interactions')
  const projectRoutes = require('./routes/projects')
  const membershipRoutes = require('./routes/membership')
  const searchRoutes = require('./routes/search')
  const notificationRoutes = require('./routes/notifications')
  const blogRoutes = require('./routes/blogs')
  const eventRoutes = require('./routes/events')
  const userRoutes = require('./routes/users')
  const adminRoutes = userRoutes.admin
  const messageRoutes = require('./routes/messages')
  const bookmarkRoutes = require('./routes/bookmarks')

  // API Routes — mounted at root paths only (no /api prefix needed since
  // the frontend axios instance points directly to localhost:4000).
  // Previously routes were double-mounted at both /api/* and /* which
  // doubled the Express router matching overhead on every request.
  app.use('/auth', authRoutes)
  app.use('/communities', communitiesRoutes)
  app.use('/posts', postsRoutes)
  app.use('/explore', exploreRoutes)
  app.use('/interactions', interactions)
  app.use('/projects', projectRoutes)
  app.use('/membership', membershipRoutes)
  app.use('/search', searchRoutes)
  app.use('/notifications', notificationRoutes)
  app.use('/blogs', blogRoutes)
  app.use('/events', eventRoutes)
  app.use('/users', userRoutes)
  app.use('/admin', adminRoutes)
  app.use('/messages', messageRoutes)
  app.use('/bookmarks', bookmarkRoutes)

  /** Health check endpoint — used by load balancers and monitoring tools. */
  app.get('/health', (req, res) => res.json({ ok: true }))

  // ─── Database Connection & Seeding ─────────────────────────────────────────

  /**
   * Connect to the database (MongoDB via Mongoose) and seed initial data
   * if the database is empty. Both operations are non-fatal — the server
   * continues running even if DB is unavailable (services return 503).
   */
  try {
    const conn = await connectDB()
    if (conn) {
      console.log('DB connection established, running seed if necessary')
      await seedIfEmpty()
    } else {
      console.log('No DB connection; running without seeding.')
    }
  } catch (err) {
    console.error('DB connect/seed error', err)
  }

  // ─── Global Error Handler ───────────────────────────────────────────────────

  /**
   * Centralized error handler — must be registered AFTER all routes.
   * Catches any error passed to `next(err)` and returns a structured JSON response.
   */
  app.use(errorHandler)

  // ─── Start Listening ────────────────────────────────────────────────────────

  const port = PORT || 4000
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`)
  })
}

start().catch(err => {
  console.error('Failed to start server', err)
  process.exit(1)
})
