const { pool } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class UserModel {

  // =========================
  // CREATE NORMAL USER
  // =========================
  static async create({ name, email, hashedPassword, role = 'user' }) {
    const id = uuidv4();

    await pool.execute(
      `INSERT INTO users (id, name, email, password, role)
       VALUES (?, ?, ?, ?, ?)`,
      [
        id,
        name,
        email,
        hashedPassword || null, // 👈 FIX: prevents null crash for safety
        role
      ]
    );

    return this.findById(id);
  }

  // =========================
  // FIND BY ID (SAFE USER)
  // =========================
  static async findById(id) {
    const [rows] = await pool.execute(
      `SELECT id, name, email, role, google_id, created_at, updated_at
       FROM users WHERE id = ?`,
      [id]
    );

    return rows[0] || null;
  }

  // =========================
  // FIND BY EMAIL
  // =========================
  static async findByEmail(email) {
    const [rows] = await pool.execute(
      `SELECT id, name, email, password, role, google_id, created_at
       FROM users WHERE email = ?`,
      [email]
    );

    return rows[0] || null;
  }

  // =========================
  // GOOGLE USER CREATE (FIXED)
  // =========================
  static async createGoogleUser({ name, email, googleId }) {
    const id = uuidv4();

    await pool.execute(
      `INSERT INTO users (id, name, email, role, google_id, password)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        id,
        name,
        email,
        'user',
        googleId,
        null // 👈 FIX: prevents "password cannot be null"
      ]
    );

    return this.findById(id);
  }

  // =========================
  // GOOGLE FIND
  // =========================
  static async findByGoogleId(googleId) {
    const [rows] = await pool.execute(
      `SELECT id, name, email, role, google_id, created_at
       FROM users WHERE google_id = ?`,
      [googleId]
    );

    return rows[0] || null;
  }

  // =========================
  // REFRESH TOKEN
  // =========================
  static async updateRefreshToken(id, token) {
    await pool.execute(
      'UPDATE users SET refresh_token = ? WHERE id = ?',
      [token, id]
    );
  }

  static async findByRefreshToken(token) {
    const [rows] = await pool.execute(
      `SELECT id, name, email, role, created_at
       FROM users WHERE refresh_token = ?`,
      [token]
    );

    return rows[0] || null;
  }

  // =========================
  // RESET PASSWORD
  // =========================
  static async saveResetToken(email, token, expiry) {
    await pool.execute(
      `UPDATE users 
       SET reset_password_token = ?, reset_password_expires = ?
       WHERE email = ?`,
      [token, expiry, email]
    );
  }

  static async findByResetToken(token) {
    const [rows] = await pool.execute(
      `SELECT id, name, email, role
       FROM users 
       WHERE reset_password_token = ? 
       AND reset_password_expires > NOW()`,
      [token]
    );

    return rows[0] || null;
  }

  static async updatePassword(id, hashedPassword) {
    await pool.execute(
      `UPDATE users 
       SET password = ?, reset_password_token = NULL, reset_password_expires = NULL
       WHERE id = ?`,
      [hashedPassword, id]
    );
  }

  // =========================
  // USERS LIST
  // =========================
  static async findAll({ page, limit, offset }) {
    const safeLimit = Math.max(1, parseInt(limit, 10) || 10);
    const safeOffset = Math.max(0, parseInt(offset, 10) || 0);

    const [rows] = await pool.execute(
      `SELECT id, name, email, role, created_at
       FROM users
       ORDER BY created_at DESC
       LIMIT ${safeLimit} OFFSET ${safeOffset}`
    );

    const [[{ total }]] = await pool.execute(
      'SELECT COUNT(*) as total FROM users'
    );

    return { users: rows, total };
  }

  // =========================
  // ROLE UPDATE
  // =========================
  static async updateRole(id, role) {
    await pool.execute(
      'UPDATE users SET role = ? WHERE id = ?',
      [role, id]
    );

    return this.findById(id);
  }

  static async delete(id) {
    const [result] = await pool.execute(
      'DELETE FROM users WHERE id = ?',
      [id]
    );

    return result.affectedRows > 0;
  }
}

module.exports = UserModel;