const express = require('express')
const router = express.Router()
const Notification = require('../models/Notification')
const { requireAuth } = require('../middleware/authMiddleware')

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '20', 10)
    const skip = (page - 1) * limit
    const notifs = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean()
    res.json({ success: true, data: { notifications: notifs } })
  } catch (err) { next(err) }
})

router.post('/:id/read', requireAuth, async (req, res, next) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { read: true })
    res.json({ success: true })
  } catch (err) { next(err) }
})

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    await Notification.findByIdAndDelete(req.params.id)
    res.json({ success: true })
  } catch (err) { next(err) }
})

module.exports = router
