const { body } = require('express-validator')

const registerValidator = [
  body('name').isLength({ min: 2 }).withMessage('Name is required'),
  body('username').isLength({ min: 3 }).withMessage('Username is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
]

const loginValidator = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 1 }).withMessage('Password required'),
]

module.exports = { registerValidator, loginValidator }
