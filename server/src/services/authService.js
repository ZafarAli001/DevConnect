const bcrypt = require('bcryptjs')
const userRepo = require('../repositories/userRepository')
const RefreshToken = require('../models/RefreshToken')
const { signAccessToken, signRefreshToken } = require('../utils/jwt')

const crypto = require('crypto')

async function register({ name, username, email, password }) {
  const existing = await userRepo.findByEmail(email)
  if (existing) throw { status: 400, message: 'Email already registered' }
  const existingUsername = await userRepo.findByUsername(username)
  if (existingUsername) throw { status: 400, message: 'Username taken' }
  const hash = await bcrypt.hash(password, 10)
  const verifyToken = crypto.randomBytes(24).toString('hex')
  const user = await userRepo.createUser({ name, username, email, passwordHash: hash, verifyToken, verified: false })
  // In production send verification email with token. Return token for dev/testing.
  return { user, verifyToken }
}

async function login({ email, password }) {
  const user = await userRepo.findByEmail(email)
  if (!user) throw { status: 401, message: 'Invalid credentials' }
  const ok = await bcrypt.compare(password, user.passwordHash || '')
  if (!ok) throw { status: 401, message: 'Invalid credentials' }
  if (!user.verified) throw { status: 403, message: 'Email not verified' }
  const accessToken = signAccessToken(user)
  const refreshToken = signRefreshToken(user)
  // persist refresh token
  await RefreshToken.create({ token: refreshToken, userId: user._id.toString(), expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30) })
  return { user, accessToken, refreshToken }
}

async function refresh({ token }) {
  if (!token) throw { status: 401, message: 'No token' }
  const stored = await RefreshToken.findOne({ token, revoked: false })
  if (!stored) throw { status: 401, message: 'Invalid refresh token' }
  // verify signature
  const jwt = require('jsonwebtoken')
  const { JWT_SECRET } = require('../config')
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    const userId = payload.sub
    const user = await userRepo.findById(userId)
    if (!user) throw { status: 401, message: 'User not found' }
    // rotate: revoke old token and issue new one
    stored.revoked = true
    await stored.save()
    const newRefresh = signRefreshToken(user)
    await RefreshToken.create({ token: newRefresh, userId: user._id.toString(), expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30) })
    const accessToken = signAccessToken(user)
    return { accessToken, refreshToken: newRefresh }
  } catch (err) {
    throw { status: 401, message: 'Invalid refresh token' }
  }
}

async function revokeRefresh(token) {
  if (!token) return
  await RefreshToken.findOneAndUpdate({ token }, { revoked: true })
}

async function forgotPassword(email) {
  const user = await userRepo.findByEmail(email)
  if (!user) throw { status: 404, message: 'User not found' }
  const token = crypto.randomBytes(24).toString('hex')
  const expires = new Date(Date.now() + 1000 * 60 * 60) // 1 hour
  await require('../models/User').findByIdAndUpdate(user._id, { resetPasswordToken: token, resetPasswordExpires: expires })
  // In production send email
  return { token }
}

async function resetPassword(token, newPassword) {
  const User = require('../models/User')
  const user = await User.findOne({ resetPasswordToken: token, resetPasswordExpires: { $gt: new Date() } })
  if (!user) throw { status: 400, message: 'Invalid or expired token' }
  const hash = await bcrypt.hash(newPassword, 10)
  user.passwordHash = hash
  user.resetPasswordToken = null
  user.resetPasswordExpires = null
  await user.save()
  return { message: 'Password reset' }
}

async function verifyEmail(token) {
  const User = require('../models/User')
  const user = await User.findOne({ verifyToken: token })
  if (!user) throw { status: 400, message: 'Invalid token' }
  user.verified = true
  user.verifyToken = null
  await user.save()
  return { message: 'Verified' }
}

async function changePassword(userId, currentPassword, newPassword) {
  const userRepo = require('../repositories/userRepository')
  const user = await userRepo.findById(userId)
  if (!user) throw { status: 404, message: 'User not found' }
  const ok = await bcrypt.compare(currentPassword, user.passwordHash || '')
  if (!ok) throw { status: 401, message: 'Current password is incorrect' }
  const hash = await bcrypt.hash(newPassword, 10)
  user.passwordHash = hash
  await user.save()
  return { message: 'Password changed' }
}

module.exports = { register, login, refresh, revokeRefresh, forgotPassword, resetPassword, verifyEmail, changePassword }
