const express = require('express')
const router = express.Router()
const User = require('../models/User')
const Post = require('../models/Post')
const Project = require('../models/Project')
const Community = require('../models/Community')
const Technology = require('../models/Technology')

router.get('/', async (req, res, next) => {
  try {
    const q = req.query.q || ''
    if (!q || q.length < 2) return res.json({ success: true, data: { results: [] } })
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '20', 10)
    const skip = (page - 1) * limit
    const filter = { $text: { $search: q } }
    const [users, posts, projects, communities, techs] = await Promise.all([
      User.find(filter).skip(skip).limit(limit).lean(),
      Post.find(filter).skip(skip).limit(limit).lean(),
      Project.find(filter).skip(skip).limit(limit).lean(),
      Community.find(filter).skip(skip).limit(limit).lean(),
      Technology.find({ tag: { $regex: q, $options: 'i' } }).skip(skip).limit(limit).lean(),
    ])
    res.json({ success: true, data: { results: { users, posts, projects, communities, techs } } })
  } catch (err) { next(err) }
})

module.exports = router
