const interactionRepo = require('../repositories/interactionRepository')

async function like(postId, userId) {
  return interactionRepo.likePost(postId, userId)
}

async function unlike(postId, userId) {
  return interactionRepo.unlikePost(postId, userId)
}

async function bookmark(postId, userId) {
  return interactionRepo.bookmarkPost(postId, userId)
}

async function unbookmark(postId, userId) {
  return interactionRepo.unbookmarkPost(postId, userId)
}

async function comment(postId, userId, content, parentId) {
  return interactionRepo.addComment(postId, userId, content, parentId)
}

module.exports = { like, unlike, bookmark, unbookmark, comment }
