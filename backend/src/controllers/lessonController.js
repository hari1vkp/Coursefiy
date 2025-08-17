const { Lesson, Course } = require('../models');

/**
 * Get specific lesson
 */
const getLesson = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const lesson = await Lesson.findById(id);
    
    if (!lesson) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'LESSON_NOT_FOUND',
          message: 'Lesson not found'
        }
      });
    }

    // Check if lesson belongs to user's course
    const course = await Course.findById(lesson.course_id);
    if (!course || course.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'ACCESS_DENIED',
          message: 'You do not have access to this lesson'
        }
      });
    }

    res.json({
      success: true,
      data: lesson
    });

  } catch (error) {
    console.error('Get lesson error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'LESSON_FETCH_FAILED',
        message: 'Failed to fetch lesson'
      }
    });
  }
};

/**
 * Get lessons for a course
 */
const getCourseLessons = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    // Check if course belongs to user
    const course = await Course.findById(courseId);
    if (!course || course.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'ACCESS_DENIED',
          message: 'You do not have access to this course'
        }
      });
    }

    const lessons = await Lesson.findByCourseId(courseId);

    res.json({
      success: true,
      data: lessons
    });

  } catch (error) {
    console.error('Get course lessons error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'LESSONS_FETCH_FAILED',
        message: 'Failed to fetch lessons'
      }
    });
  }
};

module.exports = {
  getLesson,
  getCourseLessons
};