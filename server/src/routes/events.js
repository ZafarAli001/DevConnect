const express = require('express')
const router = express.Router()
const Event = require('../models/Event')
const { requireAuth } = require('../middleware/authMiddleware')
const mongoose = require('mongoose')

function dbReady() { return mongoose.connection && mongoose.connection.readyState === 1 }

router.get('/', async (req, res, next) => {
  try {
    if (!dbReady()) return res.json({ success: true, data: { events: [] } })
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '20', 10)
    const skip = (page - 1) * limit
    const events = await Event.find({ start: { $gte: new Date() } }).sort({ start: 1 }).skip(skip).limit(limit).lean()
    res.json({ success: true, data: { events } })
  } catch (err) { next(err) }
})

router.get('/:id', async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const event = await Event.findById(req.params.id).lean()
    if (!event) return res.status(404).json({ success: false, message: 'Not found' })
    res.json({ success: true, data: { event } })
  } catch (err) { next(err) }
})

router.post('/', requireAuth, async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const event = await Event.create({ ...req.body })
    res.status(201).json({ success: true, data: { event } })
  } catch (err) { next(err) }
})

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const updated = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean()
    res.json({ success: true, data: { event: updated } })
  } catch (err) { next(err) }
})

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    await Event.findByIdAndDelete(req.params.id)
    res.json({ success: true })
  } catch (err) { next(err) }
})

module.exports = router
