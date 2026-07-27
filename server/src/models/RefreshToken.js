const mongoose = require('mongoose')

const RefreshTokenSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  userId: { type: String, required: true, index: true },
  revoked: { type: Boolean, default: false },
  expiresAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
})

module.exports = mongoose.models.RefreshToken || mongoose.model('RefreshToken', RefreshTokenSchema)
