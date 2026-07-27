const mongoose = require('mongoose')

const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  start: { type: Date },
  end: { type: Date },
  location: { type: String },
  tags: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
})

module.exports = mongoose.models.Event || mongoose.model('Event', EventSchema)
