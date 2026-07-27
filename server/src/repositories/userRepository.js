const User = require('../models/User')

async function createUser(data) {
  return User.create(data)
}

async function findByEmail(email) {
  return User.findOne({ email }).lean()
}

async function findById(id) {
  return User.findById(id).lean()
}

async function findByUsername(username) {
  return User.findOne({ username }).lean()
}

module.exports = { createUser, findByEmail, findById, findByUsername }
