const Membership = require('../models/Membership')

async function listMembers(communityId, page = 1, limit = 50) {
  const skip = (page - 1) * limit
  return Membership.find({ communityId }).skip(skip).limit(limit).lean()
}

async function getMember(communityId, userId) {
  return Membership.findOne({ communityId, userId }).lean()
}

async function promote(communityId, userId, role) {
  if (!['moderator', 'admin'].includes(role)) throw { status: 400, message: 'Invalid role' }
  return Membership.findOneAndUpdate({ communityId, userId }, { role }, { new: true }).lean()
}

async function removeMember(communityId, userId) {
  return Membership.findOneAndDelete({ communityId, userId })
}

module.exports = { listMembers, getMember, promote, removeMember }
