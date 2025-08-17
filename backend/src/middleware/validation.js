const { isValidEmail, validatePassword, sanitizeString } = require('../utils/validation');
const youtubeService = require('../services/youtubeService');

/**
 * Validate course creation request
 */
const validateCourseCreation = (req, res, next) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_URL',
        message: 'YouTube URL is required'
      }
    });
  }

  // Basic URL validation
  const urlType = youtubeService.getUrlType(url);
  if (!urlType) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_URL',
        message: 'Please provide a valid YouTube video or playlist URL'
      }
    });
  }

  next();
};

/**
 * Validate lesson reorder request
 */
const validateLessonReorder = (req, res, next) => {
  const { lessons } = req.body;

  if (!lessons || !Array.isArray(lessons)) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_LESSONS',
        message: 'Lessons array is required'
      }
    });
  }

  // Validate each lesson has required fields
  for (const lesson of lessons) {
    if (!lesson.id || typeof lesson.id !== 'number') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_LESSON_ID',
          message: 'Each lesson must have a valid ID'
        }
      });
    }
  }

  next();
};

/**
 * Validate numeric ID parameter
 */
const validateNumericId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: `Invalid ${paramName} parameter`
        }
      });
    }

    // Convert to number for easier use
    req.params[paramName] = parseInt(id);
    next();
  };
};

/**
 * Validate progress update request
 */
const validateProgressUpdate = (req, res, next) => {
  const { status, watch_time } = req.body;

  // Validate status if provided
  if (status) {
    const validStatuses = ['not_started', 'in_progress', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_STATUS',
          message: 'Status must be one of: not_started, in_progress, completed'
        }
      });
    }
  }

  // Validate watch_time if provided
  if (watch_time !== undefined) {
    if (typeof watch_time !== 'number' || watch_time < 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_WATCH_TIME',
          message: 'Watch time must be a non-negative number'
        }
      });
    }
  }

  next();
};

/**
 * Sanitize request body strings
 */
const sanitizeBody = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    for (const key in req.body) {
      if (typeof req.body[key] === 'string') {
        req.body[key] = sanitizeString(req.body[key]);
      }
    }
  }
  next();
};

module.exports = {
  validateCourseCreation,
  validateLessonReorder,
  validateNumericId,
  validateProgressUpdate,
  sanitizeBody
};