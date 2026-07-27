const authService = require('../services/authService')

async function register(req, res, next) {
  try {
    const body = req.body
    const { user, verifyToken } = await authService.register(body)
    // In dev return verifyToken so it can be used to verify the account. In prod send via email.
    res.status(201).json({ success: true, message: 'Registered', data: { user, verifyToken } })
  } catch (err) {
    next(err)
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body
    const { user, accessToken, refreshToken } = await authService.login({ email, password })
    // set refresh token httpOnly cookie
    res.cookie('refreshToken', refreshToken, { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 1000 * 60 * 60 * 24 * 30 })
    res.json({ success: true, message: 'Logged in', data: { user, accessToken } })
  } catch (err) {
    next(err)
  }
}

async function refresh(req, res, next) {
  try {
    const token = req.cookies && req.cookies.refreshToken
    const out = await authService.refresh({ token })
    // set new refresh token cookie
    res.cookie('refreshToken', out.refreshToken, { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 1000 * 60 * 60 * 24 * 30 })
    res.json({ success: true, data: { accessToken: out.accessToken } })
  } catch (err) {
    next(err)
  }
}

async function logout(req, res, next) {
  try {
    const token = req.cookies && req.cookies.refreshToken
    await authService.revokeRefresh(token)
    res.clearCookie('refreshToken')
    res.json({ success: true, message: 'Logged out' })
  } catch (err) {
    next(err)
  }
}

async function me(req, res, next) {
  try {
    // require auth middleware should set req.user
    if (!req.user) return res.status(200).json({ success: false, message: 'No user' })
    const userRepo = require('../repositories/userRepository')
    const user = await userRepo.findById(req.user.id)
    res.json({ success: true, data: { user } })
  } catch (err) {
    next(err)
  }
}

async function forgot(req, res, next) {
  try {
    const { email } = req.body
    const out = await authService.forgotPassword(email)
    // In production, do not reveal tokens in responses. Here we return token for dev/testing.
    res.json({ success: true, data: { token: out.token } })
  } catch (err) { next(err) }
}

async function reset(req, res, next) {
  try {
    const { token, password } = req.body
    const out = await authService.resetPassword(token, password)
    res.json({ success: true, message: out.message })
  } catch (err) { next(err) }
}

async function verify(req, res, next) {
  try {
    const { token } = req.body
    const out = await authService.verifyEmail(token)
    res.json({ success: true, message: out.message })
  } catch (err) { next(err) }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body
    const userId = req.user.id
    const out = await authService.changePassword(userId, currentPassword, newPassword)
    res.json({ success: true, message: out.message })
  } catch (err) { next(err) }
}

module.exports = { register, login, refresh, logout, me, forgot, reset, verify, changePassword }
