const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),

  email: Joi.string()
    .trim()
    .email()
    .lowercase()
    .required(),

  password: Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .required()
    .messages({
      'string.pattern.base':
        'Password must contain at least one uppercase letter, one lowercase letter, and one number',
    }),

  // ❌ REMOVE ROLE COMPLETELY
}).options({ stripUnknown: true }); // 🔥 extra security

const loginSchema = Joi.object({
  email: Joi.string().trim().email().lowercase().required(),
  password: Joi.string().required(),
}).options({ stripUnknown: true });

const googleLoginSchema = Joi.object({
  token: Joi.string().required(),
}).options({ stripUnknown: true });

const forgotPasswordSchema = Joi.object({
  email: Joi.string().trim().email().lowercase().required(),
}).options({ stripUnknown: true });

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .required()
    .messages({
      'string.pattern.base':
        'Password must contain at least one uppercase letter, one lowercase letter, and one number',
    }),
}).options({ stripUnknown: true });

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
}).options({ stripUnknown: true });

module.exports = { registerSchema, loginSchema, googleLoginSchema, forgotPasswordSchema, resetPasswordSchema, refreshTokenSchema };