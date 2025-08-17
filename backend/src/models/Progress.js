const { dbHelpers } = require('../database');

/**
 * Progress Model
 * @typedef {Object} LessonProgress
 * @property {number} id
 * @property {number} user_id
 * @property {number} lesson_id
 * @property {string} status - 'not_started', 'in_progress', 'completed'
 * @property {number} watch_time
 * @property {string} completed_at
 * @property {string} updated_at
 */

class Progress {
  /**
   * Update lesson progress
   * @param {number} userId 
   * @param {number} lessonId 
   * @param {Object} progressData 
   * @returns {Promise<LessonProgress>}
   */
  static async updateLessonProgress(userId, lessonId, progressData) {
    const { status, watch_time } = progressData;
    const completed_at = status === 'completed' ? new Date().toISOString() : null;

    // Check if progress record exists
    const existing = await dbHelpers.get(
      'SELECT * FROM lesson_progress WHERE user_id = ? AND lesson_id = ?',
      [userId, lessonId]
    );

    if (existing) {
      // Update existing record
      await dbHelpers.run(
        `UPDATE lesson_progress 
         SET status = ?, watch_time = ?, completed_at = ?, updated_at = CURRENT_TIMESTAMP 
         WHERE user_id = ? AND lesson_id = ?`,
        [status, watch_time, completed_at, userId, lessonId]
      );
    } else {
      // Create new record
      await dbHelpers.run(
        `INSERT INTO lesson_progress (user_id, lesson_id, status, watch_time, completed_at) 
         VALUES (?, ?, ?, ?, ?)`,
        [userId, lessonId, status, watch_time, completed_at]
      );
    }

    return await this.getLessonProgress(userId, lessonId);
  }

  /**
   * Get lesson progress for a user
   * @param {number} userId 
   * @param {number} lessonId 
   * @returns {Promise<LessonProgress|null>}
   */
  static async getLessonProgress(userId, lessonId) {
    return await dbHelpers.get(
      'SELECT * FROM lesson_progress WHERE user_id = ? AND lesson_id = ?',
      [userId, lessonId]
    );
  }

  /**
   * Get course progress for a user
   * @param {number} userId 
   * @param {number} courseId 
   * @returns {Promise<Object>}
   */
  static async getCourseProgress(userId, courseId) {
    // Get all lessons in the course
    const lessons = await dbHelpers.query(
      'SELECT id FROM lessons WHERE course_id = ?',
      [courseId]
    );

    if (lessons.length === 0) {
      return { totalLessons: 0, completedLessons: 0, progressPercentage: 0 };
    }

    // Get completed lessons
    const completedLessons = await dbHelpers.query(
      `SELECT COUNT(*) as count FROM lesson_progress lp
       JOIN lessons l ON lp.lesson_id = l.id
       WHERE lp.user_id = ? AND l.course_id = ? AND lp.status = 'completed'`,
      [userId, courseId]
    );

    const totalLessons = lessons.length;
    const completed = completedLessons[0].count;
    const progressPercentage = totalLessons > 0 ? Math.round((completed / totalLessons) * 100) : 0;

    return {
      totalLessons,
      completedLessons: completed,
      progressPercentage
    };
  }

  /**
   * Get all progress for a user's courses
   * @param {number} userId 
   * @returns {Promise<Array>}
   */
  static async getUserProgress(userId) {
    return await dbHelpers.query(
      `SELECT lp.*, l.course_id, l.title as lesson_title, c.title as course_title
       FROM lesson_progress lp
       JOIN lessons l ON lp.lesson_id = l.id
       JOIN courses c ON l.course_id = c.id
       WHERE lp.user_id = ?
       ORDER BY lp.updated_at DESC`,
      [userId]
    );
  }

  /**
   * Mark lesson as completed
   * @param {number} userId 
   * @param {number} lessonId 
   * @returns {Promise<LessonProgress>}
   */
  static async markLessonCompleted(userId, lessonId) {
    return await this.updateLessonProgress(userId, lessonId, {
      status: 'completed',
      watch_time: 0 // Will be updated when we have actual watch time
    });
  }
}

module.exports = Progress;