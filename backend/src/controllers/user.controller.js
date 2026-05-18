const UserService = require('../services/user.service');
const { sendSuccess, sendPaginated } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const { users, pagination } = await UserService.getAll(req.query);
    return sendPaginated(res, users, pagination);
  } catch (err) {
    next(err);
  }
};

const getOne = async (req, res, next) => {
  try {
    const user = await UserService.getById(req.params.id);
    return sendSuccess(res, { user });
  } catch (err) {
    next(err);
  }
};

const updateRole = async (req, res, next) => {
  try {
    const user = await UserService.updateRole(req.params.id, req.body.role);
    return sendSuccess(res, { user }, 'User role updated');
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    await UserService.delete(req.params.id);
    return sendSuccess(res, null, 'User deleted');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getOne, updateRole, deleteUser };