const express = require('express')
const router = express.Router()
const interactionController = require('../controllers/interactionController')
const { requireAuth } = require('../middleware/authMiddleware')

router.post('/:id/like', requireAuth, interactionController.like)
router.post('/:id/unlike', requireAuth, interactionController.unlike)
router.post('/:id/bookmark', requireAuth, interactionController.bookmark)
router.post('/:id/unbookmark', requireAuth, interactionController.unbookmark)
router.post('/:id/comment', requireAuth, interactionController.comment)

module.exports = router
