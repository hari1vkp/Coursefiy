const { dbHelpers } = require('../database');
const bcrypt = require('bcryptjs');

/**
 * User Model
 * @typedef {Object} User
 * @property {number} id
 * @property {string} email
 * @property {string} password_hash
 * @property {string} created_at
 * @property {string} updated_at
 */

class User {
  /**
   * Create a new user
   * @param {string} email 
   * @param {string} password 
   * @returns {Promise<User>}
   */
  static async create(email, password) {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await dbHelpers.run(
      'INSERT INTO users (email, password_hash) VALUES (?, ?)',
      [email, hashedPassword]
    );

    return await this.findById(result.id);
  }

  /**
   * Find user by ID
   * @param {number} id 
   * @returns {Promise<User|null>}
   */
  static async findById(id) {
    return await dbHelpers.get('SELECT * FROM users WHERE id = ?', [id]);
  }

  /**
   * Find user by email
   * @param {string} email 
   * @returns {Promise<User|null>}
   */
  static async findByEmail(email) {
    return await dbHelpers.get('SELECT * FROM users WHERE email = ?', [email]);
  }

  /**
   * Verify user password
   * @param {string} password 
   * @param {string} hashedPassword 
   * @returns {Promise<boolean>}
   */
  static async verifyPassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
  }
}

module.exports = User;