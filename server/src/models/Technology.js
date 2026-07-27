const mongoose = require('mongoose')

const TechnologySchema = new mongoose.Schema({
  tag: { type: String, required: true, unique: true },
  rank: { type: Number, default: 0 },
  postsCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
})

module.exports = mongoose.models.Technology || mongoose.model('Technology', TechnologySchema)
