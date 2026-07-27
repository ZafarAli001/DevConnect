const mongoose = require('mongoose')

const MessageSchema = new mongoose.Schema({
  conversationId: { type: String, required: true, index: true },
  senderId: { type: String, required: true },
  content: { type: String },
  attachments: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
  readBy: { type: [String], default: [] },
})

module.exports = mongoose.models.Message || mongoose.model('Message', MessageSchema)
