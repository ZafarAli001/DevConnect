const communityRepo = require('../repositories/communityRepository')
const Membership = require('../models/Membership')
const User = require('../models/User')

async function createCommunity(payload, creatorId) {
  const slug = payload.slug || payload.name.toLowerCase().replace(/\s+/g, '-')
  const data = { ...payload, slug, creatorId }
  const community = await communityRepo.createCommunity(data)
  // create membership for owner
  await Membership.create({ userId: creatorId, communityId: community._id.toString(), role: 'owner' })
  await communityRepo.updateCommunity(community._id, { $inc: { memberCount: 1 } })
  return community
}

async function joinCommunity(communityId, userId) {
  const exists = await Membership.findOne({ communityId, userId })
  if (exists) return exists
  const m = await Membership.create({ communityId, userId, role: 'member' })
  await communityRepo.updateCommunity(communityId, { $inc: { memberCount: 1 } })
  return m
}

async function leaveCommunity(communityId, userId) {
  const removed = await Membership.findOneAndDelete({ communityId, userId })
  if (removed) await communityRepo.updateCommunity(communityId, { $inc: { memberCount: -1 } })
  return removed
}

async function getCommunityById(id) {
  return communityRepo.findById(id)
}

async function getCommunityBySlug(slug) {
  return communityRepo.findBySlug(slug)
}

async function searchCommunities(q, page, limit) {
  return communityRepo.search(q, page, limit)
}

async function listTrending(limit) {
  return communityRepo.listTrending(limit)
}

async function listCommunities(page, limit) {
  return communityRepo.list(page, limit)
}

module.exports = { createCommunity, joinCommunity, leaveCommunity, getCommunityById, getCommunityBySlug, searchCommunities, listTrending, listCommunities }
