const express = require('express')
const router = express.Router()
const Blog = require('../models/Blog')
const { requireAuth } = require('../middleware/authMiddleware')
const mongoose = require('mongoose')

function dbReady() { return mongoose.connection && mongoose.connection.readyState === 1 }

router.get('/', async (req, res, next) => {
  try {
    if (!dbReady()) return res.json({ success: true, data: { blogs: [] } })
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '20', 10)
    const skip = (page - 1) * limit
    const blogs = await Blog.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean()
    res.json({ success: true, data: { blogs } })
  } catch (err) { next(err) }
})

router.get('/:slug', async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const blog = await Blog.findOne({ slug: req.params.slug }).lean()
    if (!blog) return res.status(404).json({ success: false, message: 'Not found' })
    res.json({ success: true, data: { blog } })
  } catch (err) { next(err) }
})

router.post('/', requireAuth, async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const slug = req.body.title.toLowerCase().replace(/\s+/g, '-')
    const blog = await Blog.create({ ...req.body, slug, authorId: req.user.id })
    res.status(201).json({ success: true, data: { blog } })
  } catch (err) { next(err) }
})

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const blog = await Blog.findById(req.params.id)
    if (!blog || blog.authorId !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized' })
    const updated = await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean()
    res.json({ success: true, data: { blog: updated } })
  } catch (err) { next(err) }
})

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const blog = await Blog.findById(req.params.id)
    if (!blog || blog.authorId !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized' })
    await Blog.findByIdAndDelete(req.params.id)
    res.json({ success: true })
  } catch (err) { next(err) }
})

module.exports = router
