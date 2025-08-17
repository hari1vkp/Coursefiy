const { Progress, Lesson, Course } = require('../models');

/**
 * Update lesson progress
 */
const updateLessonProgress = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { status, watch_time } = req.body;
    const userId = req.user.id;

    // Validate status
    const validStatuses = ['not_started', 'in_progress', 'completed'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_STATUS',
          message: 'Status must be one of: not_started, in_progress, completed'
        }
      });
    }

    // Check if lesson exists and user has access
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'LESSON_NOT_FOUND',
          message: 'Lesson not found'
        }
      });
    }

    // Check if user has access to the course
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

    // Update progress
    const progressData = {
      status: status || 'in_progress',
      watch_time: watch_time || 0
    };

    const progress = await Progress.updateLessonProgress(userId, lessonId, progressData);

    res.json({
      success: true,
      data: progress
    });

  } catch (error) {
    console.error('Update lesson progress error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'PROGRESS_UPDATE_FAILED',
        message: 'Failed to update lesson progress'
      }
    });
  }
};

/**
 * Mark lesson as completed
 */
const markLessonCompleted = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const userId = req.user.id;

    // Check if lesson exists and user has access
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'LESSON_NOT_FOUND',
          message: 'Lesson not found'
        }
      });
    }

    // Check if user has access to the course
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

    // Mark as completed
    const progress = await Progress.markLessonCompleted(userId, lessonId);

    res.json({
      success: true,
      data: progress,
      message: 'Lesson marked as completed'
    });

  } catch (error) {
    console.error('Mark lesson completed error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'COMPLETION_FAILED',
        message: 'Failed to mark lesson as completed'
      }
    });
  }
};

/**
 * Get lesson progress
 */
const getLessonProgress = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const userId = req.user.id;

    // Check if lesson exists and user has access
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'LESSON_NOT_FOUND',
          message: 'Lesson not found'
        }
      });
    }

    // Check if user has access to the course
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

    const progress = await Progress.getLessonProgress(userId, lessonId);

    res.json({
      success: true,
      data: progress || {
        user_id: userId,
        lesson_id: lessonId,
        status: 'not_started',
        watch_time: 0,
        completed_at: null,
        updated_at: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Get lesson progress error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'PROGRESS_FETCH_FAILED',
        message: 'Failed to fetch lesson progress'
      }
    });
  }
};

/**
 * Get course progress
 */
const getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    // Check if course exists and user has access
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: 'Course not found'
        }
      });
    }

    if (course.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'ACCESS_DENIED',
          message: 'You do not have access to this course'
        }
      });
    }

    const progress = await Progress.getCourseProgress(userId, courseId);

    res.json({
      success: true,
      data: progress
    });

  } catch (error) {
    console.error('Get course progress error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'COURSE_PROGRESS_FETCH_FAILED',
        message: 'Failed to fetch course progress'
      }
    });
  }
};

/**
 * Get all user progress
 */
const getUserProgress = async (req, res) => {
  try {
    const userId = req.user.id;

    const progress = await Progress.getUserProgress(userId);

    res.json({
      success: true,
      data: progress
    });

  } catch (error) {
    console.error('Get user progress error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'USER_PROGRESS_FETCH_FAILED',
        message: 'Failed to fetch user progress'
      }
    });
  }
};

/**
 * Get course progress with lesson details
 */
const getCourseProgressWithLessons = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    // Check if course exists and user has access
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: 'Course not found'
        }
      });
    }

    if (course.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'ACCESS_DENIED',
          message: 'You do not have access to this course'
        }
      });
    }

    // Get course progress
    const courseProgress = await Progress.getCourseProgress(userId, courseId);

    // Get lessons with their progress
    const lessons = await Lesson.findByCourseId(courseId);
    const lessonsWithProgress = await Promise.all(
      lessons.map(async (lesson) => {
        const lessonProgress = await Progress.getLessonProgress(userId, lesson.id);
        return {
          ...lesson,
          progress: lessonProgress || {
            status: 'not_started',
            watch_time: 0,
            completed_at: null
          }
        };
      })
    );

    res.json({
      success: true,
      data: {
        course: course,
        progress: courseProgress,
        lessons: lessonsWithProgress
      }
    });

  } catch (error) {
    console.error('Get course progress with lessons error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'DETAILED_PROGRESS_FETCH_FAILED',
        message: 'Failed to fetch detailed course progress'
      }
    });
  }
};

module.exports = {
  updateLessonProgress,
  markLessonCompleted,
  getLessonProgress,
  getCourseProgress,
  getUserProgress,
  getCourseProgressWithLessons
};