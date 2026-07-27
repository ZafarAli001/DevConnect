const mongoose = require('mongoose')

const ConversationSchema = new mongoose.Schema({
  title: { type: String },
  participants: { type: [String], default: [] },
  isGroup: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
})

module.exports = mongoose.models.Conversation || mongoose.model('Conversation', ConversationSchema)
