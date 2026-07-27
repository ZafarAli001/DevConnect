const express = require('express')
const router = express.Router()
const AIHistory = require('../models/AIHistory')
const { requireAuth } = require('../middleware/authMiddleware')

router.post('/profile-assistant', requireAuth, async (req, res, next) => {
  try {
    const { prompt } = req.body
    const response = { message: 'AI Profile Assistant response placeholder' }
    await AIHistory.create({ userId: req.user.id, prompt, response })
    res.json({ success: true, data: { response } })
  } catch (err) { next(err) }
})

router.post('/readme-generator', requireAuth, async (req, res, next) => {
  try {
    const { projectDescription } = req.body
    const response = { markdown: '# Generated README\n\nThis is a generated README file.' }
    await AIHistory.create({ userId: req.user.id, prompt: `readme:${projectDescription}`, response })
    res.json({ success: true, data: { response } })
  } catch (err) { next(err) }
})

router.post('/documentation-generator', requireAuth, async (req, res, next) => {
  try {
    const { code } = req.body
    const response = { markdown: '# Generated Documentation\n\nThis is generated from your code.' }
    await AIHistory.create({ userId: req.user.id, prompt: `docs:${code.slice(0, 100)}`, response })
    res.json({ success: true, data: { response } })
  } catch (err) { next(err) }
})

router.post('/roadmap-generator', requireAuth, async (req, res, next) => {
  try {
    const { goal } = req.body
    const response = { roadmap: ['Phase 1: Setup', 'Phase 2: Development', 'Phase 3: Testing', 'Phase 4: Deployment'] }
    await AIHistory.create({ userId: req.user.id, prompt: `roadmap:${goal}`, response })
    res.json({ success: true, data: { response } })
  } catch (err) { next(err) }
})

router.post('/blog-generator', requireAuth, async (req, res, next) => {
  try {
    const { topic } = req.body
    const response = { content: '# Blog Post\n\nGenerated blog content about the topic.' }
    await AIHistory.create({ userId: req.user.id, prompt: `blog:${topic}`, response })
    res.json({ success: true, data: { response } })
  } catch (err) { next(err) }
})

router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '20', 10)
    const skip = (page - 1) * limit
    const history = await AIHistory.find({ userId: req.user.id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean()
    res.json({ success: true, data: { history } })
  } catch (err) { next(err) }
})

module.exports = router
