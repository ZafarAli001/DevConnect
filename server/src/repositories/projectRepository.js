const Project = require('../models/Project')

async function create(data) {
  return Project.create(data)
}

async function findById(id) {
  return Project.findById(id).lean()
}

async function list(page = 1, limit = 20) {
  const skip = (page - 1) * limit
  return Project.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean()
}

async function update(id, patch) {
  return Project.findByIdAndUpdate(id, patch, { new: true }).lean()
}

async function remove(id) {
  return Project.findByIdAndDelete(id)
}

async function search(query, page = 1, limit = 20) {
  if (!query) return []
  const skip = (page - 1) * limit
  const filter = { $text: { $search: query } }
  return Project.find(filter).skip(skip).limit(limit).lean()
}

async function trending(limit = 10) {
  return Project.find().sort({ stars: -1 }).limit(limit).lean()
}

module.exports = { create, findById, list, update, remove, search, trending }
