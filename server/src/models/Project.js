const mongoose = require('mongoose')

const ProjectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  tags: { type: [String], default: [] },
  stars: { type: Number, default: 0 },
  ownerId: { type: String },
  repoUrl: { type: String },
  featured: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
})

ProjectSchema.index({ title: 'text', description: 'text', tags: 'text' })

module.exports = mongoose.models.Project || mongoose.model('Project', ProjectSchema)
