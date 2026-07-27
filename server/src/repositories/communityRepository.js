const Community = require('../models/Community')

async function createCommunity(data) {
  const c = await Community.create(data)
  return c
}

async function findById(id) {
  return Community.findById(id).lean()
}

async function findBySlug(slug) {
  return Community.findOne({ slug }).lean()
}

async function updateCommunity(id, patch) {
  return Community.findByIdAndUpdate(id, patch, { new: true }).lean()
}

async function deleteCommunity(id) {
  return Community.findByIdAndDelete(id)
}

async function search(query, page = 1, limit = 20) {
  if (!query) return []
  const filter = { $text: { $search: query } }
  const skip = (page - 1) * limit
  return Community.find(filter).skip(skip).limit(limit).lean()
}

async function listTrending(limit = 10) {
  return Community.find().sort({ memberCount: -1 }).limit(limit).lean()
}

async function list(page = 1, limit = 20) {
  const skip = (page - 1) * limit
  return Community.find().skip(skip).limit(limit).lean()
}

module.exports = { createCommunity, findById, findBySlug, updateCommunity, deleteCommunity, search, listTrending, list }
