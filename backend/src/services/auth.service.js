const bcrypt = require('bcryptjs');
const UserModel = require('../models/user.model');
const {
  generateToken,
  generateRefreshToken,
  generateResetToken
} = require('../utils/jwt');
const { OAuth2Client } = require('google-auth-library');
const crypto = require('crypto');

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS, 10) || 12;

// ✅ MUST match frontend Google Client ID
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

class AuthService {

  // =========================
  // REGISTER
  // =========================
  static async register(data) {
    const { name, email, password } = data;

    const existing = await UserModel.findByEmail(email);
    if (existing) {
      const error = new Error('Email already registered');
      error.statusCode = 409;
      throw error;
    }

    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const user = await UserModel.create({
      name,
      email,
      hashedPassword,
      role: 'user',
    });

    const accessToken = generateToken({
      id: user.id,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      id: user.id,
      role: user.role,
    });

    await UserModel.updateRefreshToken(user.id, refreshToken);

    // ✅ SAFE: remove sensitive fields properly (NO destructuring crash)
    const safeUser = { ...user };
    delete safeUser.password;

    return {
      user: safeUser,
      token: accessToken,
      refreshToken,
    };
  }

  // =========================
  // LOGIN
  // =========================
  static async login({ email, password }) {
    const user = await UserModel.findByEmail(email);

    if (!user || !user.password) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    const accessToken = generateToken({
      id: user.id,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      id: user.id,
      role: user.role,
    });

    await UserModel.updateRefreshToken(user.id, refreshToken);

    const safeUser = { ...user };
    delete safeUser.password;

    return {
      user: safeUser,
      token: accessToken,
      refreshToken,
    };
  }

  // =========================
  // GOOGLE LOGIN (FIXED)
  // =========================
  static async googleLogin(googleToken) {
    if (!googleToken) {
      const error = new Error('Google token missing');
      error.statusCode = 400;
      throw error;
    }

    // 🔥 FIX: correct audience validation
    const ticket = await client.verifyIdToken({
      idToken: googleToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    const email = payload.email;
    const name = payload.name;
    const googleId = payload.sub;

    if (!email) {
      const error = new Error('Google email not found');
      error.statusCode = 400;
      throw error;
    }

    let user = await UserModel.findByEmail(email);

    // create user if not exists
    if (!user) {
      user = await UserModel.create({
        name,
        email,
        hashedPassword: null,
        role: 'user',
      });
    }

    const accessToken = generateToken({
      id: user.id,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      id: user.id,
      role: user.role,
    });

    await UserModel.updateRefreshToken(user.id, refreshToken);

    const safeUser = { ...user };
    delete safeUser.password;

    return {
      user: safeUser,
      token: accessToken,
      refreshToken,
    };
  }

  // =========================
  // FORGOT PASSWORD
  // =========================
  static async forgotPassword(email) {
    const user = await UserModel.findByEmail(email);

    if (!user) {
      return {
        message: 'If the email exists, a reset link has been sent.',
      };
    }

    const { resetToken, passwordResetToken } = generateResetToken();
    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    await UserModel.saveResetToken(email, passwordResetToken, expiry);

    return {
      message: 'If the email exists, a reset link has been sent.',
      devToken: process.env.NODE_ENV === 'development' ? resetToken : undefined,
    };
  }

  // =========================
  // RESET PASSWORD
  // =========================
  static async resetPassword(token, newPassword) {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await UserModel.findByResetToken(hashedToken);

    if (!user) {
      const error = new Error('Invalid or expired reset token');
      error.statusCode = 400;
      throw error;
    }

    const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

    await UserModel.updatePassword(user.id, hashedPassword);

    return { message: 'Password has been successfully reset.' };
  }

  // =========================
  // REFRESH TOKEN
  // =========================
  static async refresh(refreshToken) {
    if (!refreshToken) {
      const error = new Error('Refresh token required');
      error.statusCode = 401;
      throw error;
    }

    const user = await UserModel.findByRefreshToken(refreshToken);

    if (!user) {
      const error = new Error('Invalid refresh token');
      error.statusCode = 403;
      throw error;
    }

    const accessToken = generateToken({
      id: user.id,
      role: user.role,
    });

    return { token: accessToken };
  }
}

module.exports = AuthService;