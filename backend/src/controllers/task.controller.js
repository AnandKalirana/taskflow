const TaskService = require('../services/task.service');
const { sendSuccess, sendPaginated } = require('../utils/response');

// helper to safely extract user
const getUser = (req) => {
  if (!req.user) {
    const err = new Error('Unauthorized - user not found in request');
    err.statusCode = 401;
    throw err;
  }
  return req.user;
};

const create = async (req, res, next) => {
  try {
    const user = getUser(req);

    const task = await TaskService.create(req.body, user.id);
    return sendSuccess(res, { task }, 'Task created', 201);
  } catch (err) {
    next(err);
  }
};

const getAll = async (req, res, next) => {
  try {
    const user = getUser(req);

    const { tasks, pagination } = await TaskService.getAll(
      user.id,
      user.role,
      req.query
    );

    return sendPaginated(res, tasks, pagination);
  } catch (err) {
    next(err);
  }
};

const getOne = async (req, res, next) => {
  try {
    const user = getUser(req);

    const task = await TaskService.getById(
      req.params.id,
      user.id,
      user.role
    );

    return sendSuccess(res, { task });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const user = getUser(req);

    const task = await TaskService.update(
      req.params.id,
      req.body,
      user.id,
      user.role
    );

    return sendSuccess(res, { task }, 'Task updated');
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const user = getUser(req);

    await TaskService.delete(req.params.id, user.id, user.role);

    return sendSuccess(res, null, 'Task deleted');
  } catch (err) {
    next(err);
  }
};

const getStats = async (req, res, next) => {
  try {
    const user = getUser(req);

    const stats = await TaskService.getStats(user.id, user.role);

    return sendSuccess(res, { stats });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  create,
  getAll,
  getOne,
  update,
  remove,
  getStats
};