const express = require('express')
const router = express.Router()
const User = require('../models/User')
const { requireAuth } = require('../middleware/authMiddleware')
const mongoose = require('mongoose')

function dbReady() { return mongoose.connection && mongoose.connection.readyState === 1 }

router.get('/:username', async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const user = await User.findOne({ username: req.params.username }).select('-passwordHash').lean()
    if (!user) return res.status(404).json({ success: false, message: 'Not found' })
    res.json({ success: true, data: { user } })
  } catch (err) { next(err) }
})

router.put('/me', requireAuth, async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const { name, bio, avatar, location, website, github, linkedin, twitter, skills, experience, education, certificates } = req.body
    const updated = await User.findByIdAndUpdate(req.user.id, { name, bio, avatar, location, website, github, linkedin, twitter, skills, experience, education, certificates }, { new: true }).select('-passwordHash').lean()
    res.json({ success: true, data: { user: updated } })
  } catch (err) { next(err) }
})

router.post('/:username/follow', requireAuth, async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const targetUser = await User.findOne({ username: req.params.username })
    if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' })
    if (targetUser._id.toString() === req.user.id) return res.status(400).json({ success: false, message: 'Cannot follow yourself' })
    
    const currentUser = await User.findById(req.user.id)
    if (currentUser.following.includes(targetUser._id.toString())) {
      return res.status(400).json({ success: false, message: 'Already following' })
    }
    
    await User.findByIdAndUpdate(req.user.id, { $push: { following: targetUser._id.toString() } })
    await User.findByIdAndUpdate(targetUser._id, { $push: { followers: req.user.id } })
    
    res.json({ success: true, message: 'Followed' })
  } catch (err) { next(err) }
})

router.post('/:username/unfollow', requireAuth, async (req, res, next) => {
  try {
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const targetUser = await User.findOne({ username: req.params.username })
    if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' })
    
    await User.findByIdAndUpdate(req.user.id, { $pull: { following: targetUser._id.toString() } })
    await User.findByIdAndUpdate(targetUser._id, { $pull: { followers: req.user.id } })
    
    res.json({ success: true, message: 'Unfollowed' })
  } catch (err) { next(err) }
})

router.get('/search', async (req, res, next) => {
  try {
    if (!dbReady()) return res.json({ success: true, data: { users: [] } })
    const q = req.query.q || ''
    const filter = { $text: { $search: q } }
    const users = await User.find(filter).select('-passwordHash').limit(20).lean()
    res.json({ success: true, data: { users } })
  } catch (err) { next(err) }
})

const adminRouter = express.Router()

adminRouter.get('/stats', requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Forbidden' })
    if (!dbReady()) return res.json({ success: true, data: { totalUsers: 0, totalPosts: 0, totalCommunities: 0 } })
    
    const [totalUsers, totalPosts, totalCommunities] = await Promise.all([
      User.countDocuments(),
      require('../models/Post').countDocuments(),
      require('../models/Community').countDocuments(),
    ])
    
    res.json({ success: true, data: { totalUsers, totalPosts, totalCommunities } })
  } catch (err) { next(err) }
})

module.exports = router
module.exports.admin = adminRouter
