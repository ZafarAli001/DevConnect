const mongoose = require('mongoose')

const NotificationSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  type: { type: String },
  payload: { type: Object, default: {} },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
})

module.exports = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema)
