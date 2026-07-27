const mongoose = require('mongoose')

const CommunitySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, default: '' },
  tags: { type: [String], default: [] },
  banner: { type: String, default: '' },
  avatar: { type: String, default: '' },
  rules: { type: [String], default: [] },
  creatorId: { type: String },
  memberCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
})

CommunitySchema.index({ name: 'text', description: 'text', tags: 'text' })

module.exports = mongoose.models.Community || mongoose.model('Community', CommunitySchema)
