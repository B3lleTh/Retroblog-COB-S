const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { uploadCover } = require('../controllers/upload.controller');

router.post('/cover', auth, upload.single('cover'), uploadCover);

module.exports = router;