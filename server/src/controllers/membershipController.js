const mongoose = require('mongoose')
const membershipService = require('../services/membershipService')

function dbReady() { return mongoose.connection && mongoose.connection.readyState === 1 }

async function listMembers(req, res, next) {
  try {
    if (!dbReady()) return res.json({ success: true, data: { members: [] } })
    const slug = req.params.slug
    const Community = require('../models/Community')
    const community = await Community.findOne({ slug }).lean()
    if (!community) return res.status(404).json({ success: false, message: 'Not found' })
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '50', 10)
    const members = await membershipService.listMembers(community._id.toString(), page, limit)
    res.json({ success: true, data: { members } })
  } catch (err) { next(err) }
}

async function promote(req, res, next) {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' })
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const { slug } = req.params
    const { userId, role } = req.body
    const Community = require('../models/Community')
    const community = await Community.findOne({ slug }).lean()
    if (!community) return res.status(404).json({ success: false, message: 'Not found' })
    const member = await membershipService.promoteUser(community._id.toString(), userId, role, req.user.id)
    res.json({ success: true, data: { member } })
  } catch (err) { next(err) }
}

async function removeMember(req, res, next) {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' })
    if (!dbReady()) return res.status(503).json({ success: false, message: 'Database not available' })
    const { slug, memberId } = req.params
    const Community = require('../models/Community')
    const community = await Community.findOne({ slug }).lean()
    if (!community) return res.status(404).json({ success: false, message: 'Not found' })
    await membershipService.removeMemberFromCommunity(community._id.toString(), memberId, req.user.id)
    res.json({ success: true, message: 'Removed' })
  } catch (err) { next(err) }
}

module.exports = { listMembers, promote, removeMember }
