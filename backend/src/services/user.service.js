const UserModel = require('../models/user.model');
const { getPagination, getPaginationMeta } = require('../utils/pagination');

class UserService {
  static async getAll(query) {
    const { page, limit, offset } = getPagination(query);
    const { users, total } = await UserModel.findAll({ page, limit, offset });
    return { users, pagination: getPaginationMeta(total, page, limit) };
  }

  static async getById(id) {
    const user = await UserModel.findById(id);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }
    return user;
  }

  static async updateRole(id, role) {
    await this.getById(id);
    return UserModel.updateRole(id, role);
  }

  static async delete(id) {
    await this.getById(id);
    return UserModel.delete(id);
  }
}

module.exports = UserService;