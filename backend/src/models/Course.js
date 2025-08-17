const { dbHelpers } = require('../database');

/**
 * Course Model
 * @typedef {Object} Course
 * @property {number} id
 * @property {number} user_id
 * @property {string} title
 * @property {string} description
 * @property {string} youtube_source_url
 * @property {string} source_type - 'video' or 'playlist'
 * @property {string} created_at
 * @property {string} updated_at
 */

class Course {
  /**
   * Create a new course
   * @param {Object} courseData
   * @returns {Promise<Course>}
   */
  static async create(courseData) {
    const { user_id, title, description, youtube_source_url, source_type } = courseData;
    
    const result = await dbHelpers.run(
      `INSERT INTO courses (user_id, title, description, youtube_source_url, source_type) 
       VALUES (?, ?, ?, ?, ?)`,
      [user_id, title, description, youtube_source_url, source_type]
    );

    return await this.findById(result.id);
  }

  /**
   * Find course by ID
   * @param {number} id 
   * @returns {Promise<Course|null>}
   */
  static async findById(id) {
    return await dbHelpers.get('SELECT * FROM courses WHERE id = ?', [id]);
  }

  /**
   * Find all courses for a user
   * @param {number} userId 
   * @returns {Promise<Course[]>}
   */
  static async findByUserId(userId) {
    return await dbHelpers.query('SELECT * FROM courses WHERE user_id = ? ORDER BY created_at DESC', [userId]);
  }

  /**
   * Delete a course
   * @param {number} id 
   * @param {number} userId 
   * @returns {Promise<boolean>}
   */
  static async delete(id, userId) {
    const result = await dbHelpers.run('DELETE FROM courses WHERE id = ? AND user_id = ?', [id, userId]);
    return result.changes > 0;
  }

  /**
   * Update course
   * @param {number} id 
   * @param {Object} updates 
   * @returns {Promise<Course|null>}
   */
  static async update(id, updates) {
    const { title, description } = updates;
    await dbHelpers.run(
      'UPDATE courses SET title = ?, description = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [title, description, id]
    );
    return await this.findById(id);
  }
}

module.exports = Course;