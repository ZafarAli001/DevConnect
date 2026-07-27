const express = require('express')
const router = express.Router()
const authController = require('../controllers/authController')
const { requireAuth } = require('../middleware/authMiddleware')
const { registerValidator, loginValidator } = require('../validators/authValidators')
const { forgotValidator, resetValidator, changePasswordValidator } = require('../validators/passwordValidators')
const validateRequest = require('../middleware/validateRequest')

router.post('/register', registerValidator, validateRequest, authController.register)
router.post('/login', loginValidator, validateRequest, authController.login)
router.post('/logout', requireAuth, authController.logout)
router.post('/refresh', authController.refresh)
router.get('/me', requireAuth, authController.me)

router.post('/forgot', forgotValidator, validateRequest, authController.forgot)
router.post('/reset', resetValidator, validateRequest, authController.reset)
router.post('/verify', authController.verify)
router.post('/change-password', requireAuth, changePasswordValidator, validateRequest, authController.changePassword)

module.exports = router
