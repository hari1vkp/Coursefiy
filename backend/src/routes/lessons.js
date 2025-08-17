const express = require('express');
const router = express.Router();
const lessonController = require('../controllers/lessonController');
const { authenticateToken } = require('../middleware/auth');
const { validateNumericId } = require('../middleware/validation');

// All lesson routes require authentication
router.use(authenticateToken);

// Lesson routes
router.get('/:id', validateNumericId('id'), lessonController.getLesson);
router.get('/course/:courseId', validateNumericId('courseId'), lessonController.getCourseLessons);

module.exports = router;