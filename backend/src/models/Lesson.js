const { dbHelpers } = require('../database');

/**
 * Lesson Model
 * @typedef {Object} Lesson
 * @property {number} id
 * @property {number} course_id
 * @property {string} youtube_video_id
 * @property {string} title
 * @property {string} description
 * @property {number} duration
 * @property {string} thumbnail_url
 * @property {number} order_index
 * @property {string} created_at
 */

class Lesson {
  /**
   * Create a new lesson
   * @param {Object} lessonData
   * @returns {Promise<Lesson>}
   */
  static async create(lessonData) {
    const { course_id, youtube_video_id, title, description, duration, thumbnail_url, order_index, is_playlist } = lessonData;
    
    const result = await dbHelpers.run(
      `INSERT INTO lessons (course_id, youtube_video_id, title, description, duration, thumbnail_url, order_index, is_playlist) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [course_id, youtube_video_id, title, description, duration, thumbnail_url, order_index, is_playlist || 0]
    );

    return await this.findById(result.id);
  }

  /**
   * Find lesson by ID
   * @param {number} id 
   * @returns {Promise<Lesson|null>}
   */
  static async findById(id) {
    return await dbHelpers.get('SELECT * FROM lessons WHERE id = ?', [id]);
  }

  /**
   * Find all lessons for a course
   * @param {number} courseId 
   * @returns {Promise<Lesson[]>}
   */
  static async findByCourseId(courseId) {
    return await dbHelpers.query('SELECT * FROM lessons WHERE course_id = ? ORDER BY order_index', [courseId]);
  }

  /**
   * Update lesson order
   * @param {number} id 
   * @param {number} newOrderIndex 
   * @returns {Promise<boolean>}
   */
  static async updateOrder(id, newOrderIndex) {
    const result = await dbHelpers.run('UPDATE lessons SET order_index = ? WHERE id = ?', [newOrderIndex, id]);
    return result.changes > 0;
  }

  /**
   * Reorder lessons in a course
   * @param {number} courseId 
   * @param {Array<{id: number, order_index: number}>} lessonOrders 
   * @returns {Promise<boolean>}
   */
  static async reorderLessons(courseId, lessonOrders) {
    try {
      for (const lesson of lessonOrders) {
        await dbHelpers.run(
          'UPDATE lessons SET order_index = ? WHERE id = ? AND course_id = ?',
          [lesson.order_index, lesson.id, courseId]
        );
      }
      return true;
    } catch (error) {
      console.error('Error reordering lessons:', error);
      return false;
    }
  }

  /**
   * Delete lesson
   * @param {number} id 
   * @returns {Promise<boolean>}
   */
  static async delete(id) {
    const result = await dbHelpers.run('DELETE FROM lessons WHERE id = ?', [id]);
    return result.changes > 0;
  }
}

module.exports = Lesson;