const mongoose = require('mongoose')

const PostSchema = new mongoose.Schema({
  author: {
    id: String,
    name: String,
    username: String,
    avatar: String,
  },
  time: String,
  content: String,
  tags: [String],
  likes: { type: Number, default: 0 },
  comments: { type: Number, default: 0 },
  reposts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
})

PostSchema.index({ content: 'text', tags: 'text' })

module.exports = mongoose.models.Post || mongoose.model('Post', PostSchema)
