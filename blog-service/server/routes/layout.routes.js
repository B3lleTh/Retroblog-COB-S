const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const layoutController = require('../controllers/layout.controller')

router.get('/:blogId', auth, layoutController.getLayout)
router.put('/:blogId', auth, layoutController.updateLayout)

module.exports = router