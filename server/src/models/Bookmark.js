const mongoose = require('mongoose')

const BookmarkSchema = new mongoose.Schema({
  postId: { type: String, required: true, index: true },
  userId: { type: String, required: true, index: true },
  createdAt: { type: Date, default: Date.now },
})

BookmarkSchema.index({ postId: 1, userId: 1 }, { unique: true })

module.exports = mongoose.models.Bookmark || mongoose.model('Bookmark', BookmarkSchema)
