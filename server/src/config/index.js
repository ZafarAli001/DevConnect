const mongoose = require('mongoose')

const MONGODB_URI = process.env.MONGODB_URI || null
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:3000'
const JWT_SECRET = process.env.JWT_SECRET || 'devconnect-secret'
const PORT = process.env.PORT || 4000

async function connectDB() {
  if (!MONGODB_URI) {
    console.log('MONGODB_URI not provided — running in in-memory fallback mode')
    return null
  }
  try {
    await mongoose.connect(MONGODB_URI)
    console.log('Connected to MongoDB')
    return mongoose.connection
  } catch (err) {
    console.error('Mongo connection error', err)
    throw err
  }
}

module.exports = { MONGODB_URI, FRONTEND_ORIGIN, JWT_SECRET, PORT, connectDB }
