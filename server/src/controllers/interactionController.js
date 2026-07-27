const interactionService = require('../services/interactionService')

async function like(req, res, next) {
  try {
    const user = req.user
    if (!user) return res.status(401).json({ success: false, message: 'Unauthorized' })
    const postId = req.params.id
    const post = await interactionService.like(postId, user.id)
    res.json({ success: true, data: { post } })
  } catch (err) { next(err) }
}

async function unlike(req, res, next) {
  try {
    const user = req.user
    if (!user) return res.status(401).json({ success: false, message: 'Unauthorized' })
    const postId = req.params.id
    const post = await interactionService.unlike(postId, user.id)
    res.json({ success: true, data: { post } })
  } catch (err) { next(err) }
}

async function bookmark(req, res, next) {
  try {
    const user = req.user
    if (!user) return res.status(401).json({ success: false, message: 'Unauthorized' })
    const postId = req.params.id
    await interactionService.bookmark(postId, user.id)
    res.json({ success: true })
  } catch (err) { next(err) }
}

async function unbookmark(req, res, next) {
  try {
    const user = req.user
    if (!user) return res.status(401).json({ success: false, message: 'Unauthorized' })
    const postId = req.params.id
    await interactionService.unbookmark(postId, user.id)
    res.json({ success: true })
  } catch (err) { next(err) }
}

async function comment(req, res, next) {
  try {
    const user = req.user
    if (!user) return res.status(401).json({ success: false, message: 'Unauthorized' })
    const postId = req.params.id
    const { content, parentId } = req.body
    const c = await interactionService.comment(postId, user.id, content, parentId)
    res.status(201).json({ success: true, data: { comment: c } })
  } catch (err) { next(err) }
}

module.exports = { like, unlike, bookmark, unbookmark, comment }