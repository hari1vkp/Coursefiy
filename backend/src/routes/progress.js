const express = require('express');
const router = express.Router();
const progressController = require('../controllers/progressController');
const { authenticateToken } = require('../middleware/auth');
const { validateNumericId, validateProgressUpdate, sanitizeBody } = require('../middleware/validation');

// All progress routes require authentication
router.use(authenticateToken);
router.use(sanitizeBody);

// Progress tracking routes
router.get('/user', progressController.getUserProgress);
router.get('/course/:courseId', validateNumericId('courseId'), progressController.getCourseProgress);
router.get('/course/:courseId/detailed', validateNumericId('courseId'), progressController.getCourseProgressWithLessons);
router.get('/lesson/:lessonId', validateNumericId('lessonId'), progressController.getLessonProgress);
router.put('/lesson/:lessonId', validateNumericId('lessonId'), validateProgressUpdate, progressController.updateLessonProgress);
router.post('/lesson/:lessonId/complete', validateNumericId('lessonId'), progressController.markLessonCompleted);

module.exports = router;