const express = require('express')
const router = express.Router()
const projectController = require('../controllers/projectController')
const { requireAuth } = require('../middleware/authMiddleware')

router.get('/', projectController.list)
router.get('/search', projectController.search)
router.get('/trending', projectController.trending)
router.get('/:id', projectController.get)
router.post('/', requireAuth, projectController.create)
router.put('/:id', requireAuth, projectController.update)
router.delete('/:id', requireAuth, projectController.remove)

module.exports = router
