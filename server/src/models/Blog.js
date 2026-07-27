const mongoose = require('mongoose')

const BlogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  authorId: { type: String, required: true },
  excerpt: { type: String },
  content: { type: String },
  tags: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
})

BlogSchema.index({ title: 'text', excerpt: 'text', content: 'text', tags: 'text' })

module.exports = mongoose.models.Blog || mongoose.model('Blog', BlogSchema)
