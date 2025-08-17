const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { authenticateToken } = require('../middleware/auth');
const { 
  validateCourseCreation, 
  validateLessonReorder, 
  validateNumericId,
  sanitizeBody 
} = require('../middleware/validation');

// All course routes require authentication
router.use(authenticateToken);
router.use(sanitizeBody);

// Course management routes
router.get('/', courseController.getUserCourses);
router.post('/', validateCourseCreation, courseController.createCourse);
router.get('/:id', validateNumericId('id'), courseController.getCourse);
router.delete('/:id', validateNumericId('id'), courseController.deleteCourse);
router.put('/:id/lessons/reorder', validateNumericId('id'), validateLessonReorder, courseController.reorderLessons);

module.exports = router;