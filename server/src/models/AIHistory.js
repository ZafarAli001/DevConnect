const mongoose = require('mongoose')

const AIHistorySchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  prompt: { type: String },
  response: { type: Object },
  createdAt: { type: Date, default: Date.now },
})

module.exports = mongoose.models.AIHistory || mongoose.model('AIHistory', AIHistorySchema)
