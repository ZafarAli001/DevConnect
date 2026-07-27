const membershipRepo = require('../repositories/membershipRepository')
const Membership = require('../models/Membership')

async function listMembers(communityId, page, limit) {
  return membershipRepo.listMembers(communityId, page, limit)
}

async function promoteUser(communityId, userId, role, requesterId) {
  const requester = await membershipRepo.getMember(communityId, requesterId)
  if (!requester || !['owner', 'admin'].includes(requester.role)) throw { status: 403, message: 'Not authorized' }
  return membershipRepo.promote(communityId, userId, role)
}

async function removeMemberFromCommunity(communityId, userId, requesterId) {
  const requester = await membershipRepo.getMember(communityId, requesterId)
  if (!requester || !['owner', 'admin', 'moderator'].includes(requester.role)) throw { status: 403, message: 'Not authorized' }
  return membershipRepo.removeMember(communityId, userId)
}

module.exports = { listMembers, promoteUser, removeMemberFromCommunity }
