const express = require('express')
const router = express.Router()
const communityController = require('../controllers/communityController')

// public
router.get('/', communityController.listCommunities)
router.get('/search', communityController.searchCommunities)
router.get('/trending', communityController.trending)
router.get('/:slug', communityController.getCommunity)

// protected (expects req.user assignment by auth middleware)
router.post('/', communityController.createCommunity)
router.post('/:slug/join', communityController.joinCommunity)
router.post('/:slug/leave', communityController.leaveCommunity)

module.exports = router
