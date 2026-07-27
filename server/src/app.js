const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const bodyParser = require('body-parser')
const rateLimit = require('express-rate-limit')
const { FRONTEND_ORIGIN } = require('./config')
const errorHandler = require('./middleware/errorHandler')

function createApp() {
  const app = express()
  app.use(helmet())
  app.use(bodyParser.json())
  app.use(bodyParser.urlencoded({ extended: true }))
  app.use(cookieParser())
  app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }))
  app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }))

  // attach common middleware or helpers here if needed

  // health
  app.get('/health', (req, res) => res.json({ ok: true }))

  // error handler must be last
  app.use(errorHandler)

  return app
}

module.exports = createApp
