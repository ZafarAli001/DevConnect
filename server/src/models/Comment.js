const mongoose = require('mongoose')

const CommentSchema = new mongoose.Schema({
  postId: { type: String, required: true, index: true },
  authorId: { type: String, required: true },
  content: { type: String, required: true },
  parentId: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
})

module.exports = mongoose.models.Comment || mongoose.model('Comment', CommentSchema)
