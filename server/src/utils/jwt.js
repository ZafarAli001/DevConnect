const jwt = require('jsonwebtoken')
const { JWT_SECRET } = require('../config')

function signAccessToken(user) {
  // short lived access token
  const payload = { role: user.role, email: user.email }
  return jwt.sign(payload, JWT_SECRET, { subject: user.id.toString(), expiresIn: '15m' })
}

function signRefreshToken(user) {
  // longer lived refresh token
  const payload = { }
  return jwt.sign(payload, JWT_SECRET, { subject: user.id.toString(), expiresIn: '30d' })
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET)
}

module.exports = { signAccessToken, signRefreshToken, verifyToken }
