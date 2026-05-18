const AuthService = require('../services/auth.service');
const { sendSuccess } = require('../utils/response');

const register = async (req, res, next) => {
  try {
    const { user, token, refreshToken } = await AuthService.register(req.body);
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', maxAge: 30 * 24 * 60 * 60 * 1000 });
    return sendSuccess(res, { user, token }, 'Registration successful', 201);
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { user, token, refreshToken } = await AuthService.login(req.body);
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', maxAge: 30 * 24 * 60 * 60 * 1000 });
    return sendSuccess(res, { user, token }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

const googleLogin = async (req, res, next) => {
  try {
    const { user, token, refreshToken } = await AuthService.googleLogin(req.body.token);
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', maxAge: 30 * 24 * 60 * 60 * 1000 });
    return sendSuccess(res, { user, token }, 'Google Login successful');
  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const result = await AuthService.forgotPassword(req.body.email);
    return sendSuccess(res, result, 'Forgot password request processed');
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const result = await AuthService.resetPassword(req.body.token, req.body.password);
    return sendSuccess(res, result, 'Password reset successfully');
  } catch (err) {
    next(err);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const tokenCookie = req.cookies?.refreshToken || req.body.refreshToken;
    const { token } = await AuthService.refresh(tokenCookie);
    return sendSuccess(res, { token }, 'Token refreshed');
  } catch (err) {
    next(err);
  }
};

const me = async (req, res) => {
  return sendSuccess(res, { user: req.user }, 'Profile retrieved');
};

module.exports = { register, login, googleLogin, forgotPassword, resetPassword, refreshToken, me };