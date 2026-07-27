const postRepo = require('../repositories/postRepository')

async function createPost(payload, author) {
  const post = await postRepo.createPost({ author, ...payload })
  return post
}

async function getPost(id) {
  return postRepo.findById(id)
}

async function listPosts(page, limit) {
  return postRepo.list(page, limit)
}

module.exports = { createPost, getPost, listPosts }
