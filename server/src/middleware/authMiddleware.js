const jwt = require('jsonwebtoken')
const { JWT_SECRET } = require('../config')

function requireAuth(req, res, next) {
  const auth = req.headers['authorization']
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ success: false, message: 'Unauthorized' })
  const token = auth.split(' ')[1]
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = { id: payload.sub, role: payload.role, email: payload.email }
    return next()
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' })
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' })
    if (req.user.role !== role && req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Forbidden' })
    next()
  }
}

module.exports = { requireAuth, requireRole }
