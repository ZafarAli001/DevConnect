const express = require('express')
const router = express.Router()
const membershipController = require('../controllers/membershipController')
const { requireAuth } = require('../middleware/authMiddleware')

router.get('/:slug/members', membershipController.listMembers)
router.post('/:slug/members/promote', requireAuth, membershipController.promote)
router.delete('/:slug/members/:memberId', requireAuth, membershipController.removeMember)

module.exports = router
