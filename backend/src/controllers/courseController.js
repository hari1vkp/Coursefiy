const { Course, Lesson } = require('../models');
const youtubeService = require('../services/youtubeService');

/**
 * Create course from YouTube URL
 */
const createCourse = async (req, res) => {
  try {
    const { url } = req.body;
    const userId = req.user.id;

    if (!url) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_URL',
          message: 'YouTube URL is required'
        }
      });
    }

    // Process YouTube URL
    const result = await youtubeService.processYouTubeUrl(url);
    
    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_URL',
          message: result.error
        }
      });
    }

    const { type, data } = result;

    // Check if this is placeholder playlist data
    if (type === 'playlist' && data.isPlaceholder) {
      console.warn(`Creating course with placeholder playlist data for: ${data.id}`);
    }

    // Create course
    const courseData = {
      user_id: userId,
      title: data.title,
      description: data.description || '',
      youtube_source_url: url,
      source_type: type
    };

    const course = await Course.create(courseData);

    // Create lessons
    if (type === 'video') {
      // Single video course
      await Lesson.create({
        course_id: course.id,
        youtube_video_id: data.id,
        title: data.title,
        description: data.description || '',
        duration: data.duration || 0,
        thumbnail_url: data.thumbnailUrl,
        order_index: 1
      });
    } else if (type === 'playlist') {
      // Playlist course - create lessons for each video
      for (let i = 0; i < data.videos.length; i++) {
        const video = data.videos[i];
        await Lesson.create({
          course_id: course.id,
          youtube_video_id: video.id,
          title: video.title,
          description: video.description || '',
          duration: video.duration || 0,
          thumbnail_url: video.thumbnailUrl,
          order_index: i + 1,
          is_playlist: video.isPlaylist || false
        });
      }
    }

    // Get complete course with lessons
    const completeCourse = await getCourseWithLessons(course.id);

    res.status(201).json({
      success: true,
      data: completeCourse
    });

  } catch (error) {
    console.error('Course creation error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'COURSE_CREATION_FAILED',
        message: 'Failed to create course'
      }
    });
  }
};

/**
 * Get all courses for authenticated user
 */
const getUserCourses = async (req, res) => {
  try {
    const userId = req.user.id;
    const { Progress } = require('../models');
    const courses = await Course.findByUserId(userId);

    // Add lesson count and progress to each course
    const coursesWithDetails = await Promise.all(
      courses.map(async (course) => {
        const lessons = await Lesson.findByCourseId(course.id);
        const progress = await Progress.getCourseProgress(userId, course.id);
        return {
          ...course,
          lessonCount: lessons.length,
          progress: progress
        };
      })
    );

    res.json({
      success: true,
      data: coursesWithDetails
    });

  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'COURSES_FETCH_FAILED',
        message: 'Failed to fetch courses'
      }
    });
  }
};

/**
 * Get specific course with lessons
 */
const getCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const course = await Course.findById(id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: 'Course not found'
        }
      });
    }

    // Check if course belongs to user
    if (course.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'ACCESS_DENIED',
          message: 'You do not have access to this course'
        }
      });
    }

    const courseWithLessons = await getCourseWithLessons(id, userId);

    res.json({
      success: true,
      data: courseWithLessons
    });

  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'COURSE_FETCH_FAILED',
        message: 'Failed to fetch course'
      }
    });
  }
};

/**
 * Delete course
 */
const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const course = await Course.findById(id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: 'Course not found'
        }
      });
    }

    // Check if course belongs to user
    if (course.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'ACCESS_DENIED',
          message: 'You do not have access to this course'
        }
      });
    }

    const deleted = await Course.delete(id, userId);
    
    if (!deleted) {
      return res.status(500).json({
        success: false,
        error: {
          code: 'DELETE_FAILED',
          message: 'Failed to delete course'
        }
      });
    }

    res.json({
      success: true,
      message: 'Course deleted successfully'
    });

  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'COURSE_DELETE_FAILED',
        message: 'Failed to delete course'
      }
    });
  }
};

/**
 * Reorder lessons in a course
 */
const reorderLessons = async (req, res) => {
  try {
    const { id } = req.params;
    const { lessons } = req.body;
    const userId = req.user.id;

    if (!lessons || !Array.isArray(lessons)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_LESSON_ORDER',
          message: 'Lessons array is required'
        }
      });
    }

    const course = await Course.findById(id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: 'Course not found'
        }
      });
    }

    // Check if course belongs to user
    if (course.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'ACCESS_DENIED',
          message: 'You do not have access to this course'
        }
      });
    }

    // Validate lesson order data
    const lessonOrders = lessons.map((lesson, index) => ({
      id: lesson.id,
      order_index: index + 1
    }));

    const success = await Lesson.reorderLessons(id, lessonOrders);
    
    if (!success) {
      return res.status(500).json({
        success: false,
        error: {
          code: 'REORDER_FAILED',
          message: 'Failed to reorder lessons'
        }
      });
    }

    // Return updated course with lessons
    const updatedCourse = await getCourseWithLessons(id, userId);

    res.json({
      success: true,
      data: updatedCourse
    });

  } catch (error) {
    console.error('Reorder lessons error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'LESSON_REORDER_FAILED',
        message: 'Failed to reorder lessons'
      }
    });
  }
};

/**
 * Helper function to get course with lessons
 */
const getCourseWithLessons = async (courseId, userId = null) => {
  const course = await Course.findById(courseId);
  const lessons = await Lesson.findByCourseId(courseId);
  
  let courseData = {
    ...course,
    lessons: lessons
  };

  // Add progress if userId is provided
  if (userId) {
    const { Progress } = require('../models');
    const progress = await Progress.getCourseProgress(userId, courseId);
    courseData.progress = progress;

    // Add progress to each lesson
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
    courseData.lessons = lessonsWithProgress;
  }
  
  return courseData;
};

module.exports = {
  createCourse,
  getUserCourses,
  getCourse,
  deleteCourse,
  reorderLessons
};