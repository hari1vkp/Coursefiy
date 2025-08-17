const express = require('express');
const router = express.Router();
const youtubeController = require('../controllers/youtubeController');

// Test routes for YouTube service
router.post('/test', youtubeController.testUrl);
router.post('/validate', youtubeController.validateUrl);

module.exports = router;