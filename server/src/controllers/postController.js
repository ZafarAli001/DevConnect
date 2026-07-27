const mongoose = require('mongoose')
const postService = require('../services/postService')

function dbReady() { return mongoose.connection && mongoose.connection.readyState === 1 }

async function create(req, res, next) {
  try {
    const user = req.user
    if (!user) return res.status(401).json({ success: false, message: 'Unauthorized' })
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const payload = req.body
    const post = await postService.createPost(payload, { id: user.id, name: user.name || '', username: user.username || '' })
    res.status(201).json({ success: true, data: { post } })
  } catch (err) {
    next(err)
  }
}

async function get(req, res, next) {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const id = req.params.id
    const post = await postService.getPost(id)
    if (!post) return res.status(404).json({ success: false, message: 'Not found' })
    res.json({ success: true, data: { post } })
  } catch (err) {
    next(err)
  }
}

async function list(req, res, next) {
  try {
    if (!dbReady()) return res.json({ success: true, data: { posts: [] } })
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '10', 10)
    const posts = await postService.listPosts(page, limit)
    res.json({ success: true, data: { posts } })
  } catch (err) {
    next(err)
  }
}

module.exports = { create, get, list }
