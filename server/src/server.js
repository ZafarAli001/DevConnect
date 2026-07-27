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

async function start() {
  const app = express()
  app.use(helmet())
  app.use(bodyParser.json())
  app.use(bodyParser.urlencoded({ extended: true }))
  app.use(cookieParser())
  app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }))

  // Basic auth middleware: extract JWT from Authorization header Bearer <token>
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

  // Rate limiter
  app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }))

  // Load all routes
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

  // Health
  app.get('/health', (req, res) => res.json({ ok: true }))

  // Connect DB and seed if available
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

  // Error handler
  app.use(errorHandler)

  const port = PORT || 4000
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`)
  })
}

start().catch(err => {
  console.error('Failed to start server', err)
  process.exit(1)
})
