const { body } = require('express-validator')

const createPostValidator = [
  body('content').isLength({ min: 1 }).withMessage('Content required'),
]

module.exports = { createPostValidator }
