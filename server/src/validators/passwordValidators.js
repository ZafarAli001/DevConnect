const { body } = require('express-validator')

const forgotValidator = [
  body('email').isEmail().withMessage('Valid email required'),
]

const resetValidator = [
  body('token').isLength({ min: 10 }).withMessage('Token required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
]

const changePasswordValidator = [
  body('currentPassword').isLength({ min: 1 }).withMessage('Current password required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
]

module.exports = { forgotValidator, resetValidator, changePasswordValidator }
