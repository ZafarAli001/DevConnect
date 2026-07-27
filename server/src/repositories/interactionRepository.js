const Like = require('../models/Like')
const Bookmark = require('../models/Bookmark')
const Comment = require('../models/Comment')
const Post = require('../models/Post')

async function likePost(postId, userId) {
  await Like.create({ postId, userId })
  return Post.findByIdAndUpdate(postId, { $inc: { likes: 1 } }, { new: true }).lean()
}

async function unlikePost(postId, userId) {
  await Like.findOneAndDelete({ postId, userId })
  return Post.findByIdAndUpdate(postId, { $inc: { likes: -1 } }, { new: true }).lean()
}

async function bookmarkPost(postId, userId) {
  await Bookmark.create({ postId, userId })
  return { ok: true }
}

async function unbookmarkPost(postId, userId) {
  await Bookmark.findOneAndDelete({ postId, userId })
  return { ok: true }
}

async function addComment(postId, authorId, content, parentId = null) {
  const c = await Comment.create({ postId, authorId, content, parentId })
  await Post.findByIdAndUpdate(postId, { $inc: { comments: 1 } })
  return c
}

module.exports = { likePost, unlikePost, bookmarkPost, unbookmarkPost, addComment }
