const express = require('express')
const router = express.Router()
const postController = require('../controllers/postController')
const { requireAuth } = require('../middleware/authMiddleware')

router.get('/', postController.list)
router.get('/:id', postController.get)
router.post('/', requireAuth, postController.create)

module.exports = router
