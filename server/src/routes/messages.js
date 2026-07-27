const express = require('express')
const router = express.Router()
const Message = require('../models/Message')
const Conversation = require('../models/Conversation')
const { requireAuth } = require('../middleware/authMiddleware')
const mongoose = require('mongoose')

function dbReady() { return mongoose.connection && mongoose.connection.readyState === 1 }

router.get('/conversations', requireAuth, async (req, res, next) => {
  try {
    if (!dbReady()) return res.json({ success: true, data: { conversations: [] } })
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '20', 10)
    const skip = (page - 1) * limit
    const convs = await Conversation.find({ participants: req.user.id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean()
    res.json({ success: true, data: { conversations: convs } })
  } catch (err) { next(err) }
})

router.get('/conversations/:id', requireAuth, async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const conv = await Conversation.findById(req.params.id).lean()
    if (!conv || !conv.participants.includes(req.user.id)) return res.status(403).json({ success: false, message: 'Forbidden' })
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '50', 10)
    const skip = (page - 1) * limit
    const messages = await Message.find({ conversationId: req.params.id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean()
    res.json({ success: true, data: { conversation: conv, messages } })
  } catch (err) { next(err) }
})

router.post('/conversations', requireAuth, async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const { title, participants, isGroup } = req.body
    const conv = await Conversation.create({ title, participants: [req.user.id, ...participants], isGroup })
    res.status(201).json({ success: true, data: { conversation: conv } })
  } catch (err) { next(err) }
})

router.post('/conversations/:id/messages', requireAuth, async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const conv = await Conversation.findById(req.params.id).lean()
    if (!conv || !conv.participants.includes(req.user.id)) return res.status(403).json({ success: false, message: 'Forbidden' })
    const msg = await Message.create({ conversationId: req.params.id, senderId: req.user.id, content: req.body.content })
    res.status(201).json({ success: true, data: { message: msg } })
  } catch (err) { next(err) }
})

module.exports = router
