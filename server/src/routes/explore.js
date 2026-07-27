const express = require('express')
const router = express.Router()
const exploreController = require('../controllers/exploreController')

router.get('/trending', exploreController.trending)
router.get('/communities', exploreController.listCommunities)
router.get('/projects', exploreController.listProjects)

module.exports = router
