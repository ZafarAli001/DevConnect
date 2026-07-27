const mongoose = require('mongoose')

const MembershipSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  communityId: { type: String, required: true, index: true },
  role: { type: String, enum: ['owner', 'admin', 'moderator', 'member'], default: 'member' },
  joinedAt: { type: Date, default: Date.now },
})

MembershipSchema.index({ userId: 1, communityId: 1 }, { unique: true })

module.exports = mongoose.models.Membership || mongoose.model('Membership', MembershipSchema)
