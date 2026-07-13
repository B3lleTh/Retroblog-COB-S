const express = require('express');
const router = express.Router();
const { getPublicBlog } = require('../controllers/public.controller');

router.get('/:slug', getPublicBlog);

module.exports = router;