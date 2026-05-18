const { pool } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class TaskModel {

  static async create({ title, description, status, priority, userId }) {
    const id = uuidv4();

    await pool.execute(
      `INSERT INTO tasks (id, title, description, status, priority, user_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        id,
        title,
        description || null,
        status || 'pending',
        priority || 'medium',
        userId
      ]
    );

    return this.findById(id);
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM tasks WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  static async findByIdAndUser(id, userId) {
    const [rows] = await pool.execute(
      'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return rows[0] || null;
  }

  // ==============================
  // FIXED USER TASKS (STABLE)
  // ==============================
  static async findAllByUser(userId, filters = {}) {
    if (!userId) throw new Error('userId is required');

    const page = Math.max(1, parseInt(filters.page, 10) || 1);
    const limit = Math.max(1, parseInt(filters.limit, 10) || 10);
    const offset = (page - 1) * limit;

    let baseQuery = 'FROM tasks WHERE user_id = ?';
    const params = [userId];
    const countParams = [userId];

    if (filters.status) {
      baseQuery += ' AND status = ?';
      params.push(filters.status);
      countParams.push(filters.status);
    }

    if (filters.priority) {
      baseQuery += ' AND priority = ?';
      params.push(filters.priority);
      countParams.push(filters.priority);
    }

    if (filters.search) {
      baseQuery += ' AND (title LIKE ? OR description LIKE ?)';
      const s = `%${filters.search}%`;
      params.push(s, s);
      countParams.push(s, s);
    }

    // COUNT QUERY
    const [countRows] = await pool.execute(
      `SELECT COUNT(*) as total ${baseQuery}`,
      countParams
    );

    const total = countRows?.[0]?.total || 0;

    // DATA QUERY
    const [rows] = await pool.execute(
      `SELECT * ${baseQuery} ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`,
      params
    );

    return { tasks: rows, total };
  }

  // ==============================
  // FIXED ADMIN TASKS
  // ==============================
  static async findAll(filters = {}) {
    const page = Math.max(1, parseInt(filters.page, 10) || 1);
    const limit = Math.max(1, parseInt(filters.limit, 10) || 10);
    const offset = (page - 1) * limit;

    let baseQuery = `
      FROM tasks t
      JOIN users u ON t.user_id = u.id
      WHERE 1=1
    `;

    const params = [];
    const countParams = [];

    if (filters.status) {
      baseQuery += ' AND t.status = ?';
      params.push(filters.status);
      countParams.push(filters.status);
    }

    if (filters.priority) {
      baseQuery += ' AND t.priority = ?';
      params.push(filters.priority);
      countParams.push(filters.priority);
    }

    if (filters.search) {
      baseQuery += ' AND (t.title LIKE ? OR t.description LIKE ?)';
      const s = `%${filters.search}%`;
      params.push(s, s);
      countParams.push(s, s);
    }

    // COUNT
    const [countRows] = await pool.execute(
      `SELECT COUNT(*) as total ${baseQuery}`,
      countParams
    );

    const total = countRows?.[0]?.total || 0;

    // DATA
    const [rows] = await pool.execute(
      `SELECT t.*, u.name as user_name, u.email as user_email
       ${baseQuery}
       ORDER BY t.created_at DESC
       LIMIT ${limit} OFFSET ${offset}`,
      params
    );

    return { tasks: rows, total };
  }

  static async update(id, data) {
    const fields = [];
    const params = [];

    if (data.title !== undefined) {
      fields.push('title = ?');
      params.push(data.title);
    }

    if (data.description !== undefined) {
      fields.push('description = ?');
      params.push(data.description);
    }

    if (data.status !== undefined) {
      fields.push('status = ?');
      params.push(data.status);
    }

    if (data.priority !== undefined) {
      fields.push('priority = ?');
      params.push(data.priority);
    }

    if (fields.length === 0) return this.findById(id);

    params.push(id);

    await pool.execute(
      `UPDATE tasks 
       SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      params
    );

    return this.findById(id);
  }

  static async delete(id) {
    const [result] = await pool.execute(
      'DELETE FROM tasks WHERE id = ?',
      [id]
    );

    return result.affectedRows > 0;
  }

  static async getStats(userId = null) {
    const where = userId ? 'WHERE user_id = ?' : '';
    const params = userId ? [userId] : [];

    const [rows] = await pool.execute(
      `SELECT 
        COUNT(*) as total,
        SUM(status = 'pending') as pending,
        SUM(status = 'in_progress') as in_progress,
        SUM(status = 'completed') as completed
       FROM tasks ${where}`,
      params
    );

    return rows[0];
  }
}

module.exports = TaskModel;