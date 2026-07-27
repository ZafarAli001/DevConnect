const Post = require('../models/Post')

async function createPost(data) {
  return Post.create(data)
}

async function findById(id) {
  return Post.findById(id).lean()
}

async function list(page = 1, limit = 10) {
  const skip = (page - 1) * limit
  return Post.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean()
}

module.exports = { createPost, findById, list }
