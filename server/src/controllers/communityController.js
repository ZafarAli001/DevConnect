const communityService = require('../services/communityService')

async function createCommunity(req, res) {
  try {
    const payload = req.body
    const creatorId = req.user && req.user.id
    const community = await communityService.createCommunity(payload, creatorId)
    res.status(201).json({ community })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Unable to create community' })
  }
}

async function getCommunity(req, res) {
  try {
    const slug = req.params.slug
    const community = await communityService.getCommunityBySlug(slug)
    if (!community) return res.status(404).json({ error: 'Not found' })
    res.json({ community })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}

async function listCommunities(req, res) {
  try {
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '20', 10)
    const communities = await communityService.listCommunities(page, limit)
    res.json({ communities })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}

async function searchCommunities(req, res) {
  try {
    const q = req.query.q || ''
    const page = parseInt(req.query.page || '1', 10)
    const limit = parseInt(req.query.limit || '20', 10)
    const results = await communityService.searchCommunities(q, page, limit)
    res.json({ results })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}

async function joinCommunity(req, res) {
  try {
    const slug = req.params.slug
    const community = await communityService.getCommunityBySlug(slug)
    if (!community) return res.status(404).json({ error: 'Not found' })
    const userId = req.user && req.user.id
    const membership = await communityService.joinCommunity(community._id, userId)
    res.json({ membership })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}

async function leaveCommunity(req, res) {
  try {
    const slug = req.params.slug
    const community = await communityService.getCommunityBySlug(slug)
    if (!community) return res.status(404).json({ error: 'Not found' })
    const userId = req.user && req.user.id
    const removed = await communityService.leaveCommunity(community._id, userId)
    res.json({ removed })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}

async function trending(req, res) {
  try {
    const limit = parseInt(req.query.limit || '10', 10)
    const list = await communityService.listTrending(limit)
    res.json({ communities: list })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
}

module.exports = { createCommunity, getCommunity, listCommunities, searchCommunities, joinCommunity, leaveCommunity, trending }
