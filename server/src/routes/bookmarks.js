const express = require('express')
const router = express.Router()
const Bookmark = require('../models/Bookmark')
const Post = require('../models/Post')
const { requireAuth } = require('../middleware/authMiddleware')
const mongoose = require('mongoose')

function dbReady() { return mongoose.connection && mongoose.connection.readyState === 1 }

router.get('/', requireAuth, async (req, res, next) => {
  try {
    if (!dbReady()) return res.json({ success: true, data: { bookmarks: [] } })
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '20', 10)
    const skip = (page - 1) * limit
    const bookmarks = await Bookmark.find({ userId: req.user.id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean()
    const postIds = bookmarks.map(b => b.postId)
    const posts = await Post.find({ _id: { $in: postIds } }).lean()
    res.json({ success: true, data: { bookmarks: posts } })
  } catch (err) { next(err) }
})

module.exports = router
