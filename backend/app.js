require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');

// ✅ Enforce Env Variables
require('./src/config/env');

const swaggerSpec = require('./src/config/swagger');
const { requestLogger } = require('./src/middlewares/logger.middleware');
const { errorHandler, notFound } = require('./src/middlewares/error.middleware');
const { apiLimiter, authLimiter } = require('./src/middlewares/rateLimiter.middleware');

const authRoutes = require('./src/routes/auth.routes');
const taskRoutes = require('./src/routes/task.routes');
const adminRoutes = require('./src/routes/admin.routes');
const healthRoutes = require('./src/routes/health.routes');

const app = express();

// Security headers
app.use(helmet());

// Cookie parser
app.use(cookieParser());

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Rate limiting
app.use(apiLimiter);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// API Docs
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { explorer: true }));

// Routes
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1/admin', adminRoutes);

// 404 & error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;