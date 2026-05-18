const TaskModel = require('../models/task.model');
const { getPagination, getPaginationMeta } = require('../utils/pagination');

class TaskService {
  static async create(data, userId) {
    return TaskModel.create({ ...data, userId });
  }

  static async getById(id, userId, userRole) {
    const task = userRole === 'admin'
      ? await TaskModel.findById(id)
      : await TaskModel.findByIdAndUser(id, userId);

    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }
    return task;
  }

  static async getAll(userId, userRole, query) {
    const { page, limit, offset } = getPagination(query);
    const filters = {
      limit,
      offset,
      status: query.status,
      priority: query.priority,
      search: query.search,
    };

    const { tasks, total } = userRole === 'admin'
      ? await TaskModel.findAll(filters)
      : await TaskModel.findAllByUser(userId, filters);

    return {
      tasks,
      pagination: getPaginationMeta(total, page, limit),
    };
  }

  static async update(id, data, userId, userRole) {
    const task = userRole === 'admin'
      ? await TaskModel.findById(id)
      : await TaskModel.findByIdAndUser(id, userId);

    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }

    return TaskModel.update(id, data);
  }

  static async delete(id, userId, userRole) {
    const task = userRole === 'admin'
      ? await TaskModel.findById(id)
      : await TaskModel.findByIdAndUser(id, userId);

    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }

    return TaskModel.delete(id);
  }

  static async getStats(userId, userRole) {
    return userRole === 'admin'
      ? TaskModel.getStats()
      : TaskModel.getStats(userId);
  }
}

module.exports = TaskService;