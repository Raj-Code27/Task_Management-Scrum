import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { globalRateLimiter } from './middlewares/rateLimiter.middleware.js';
import { notFoundHandler } from './middlewares/notFound.middleware.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { sendResponse } from './utils/apiResponse.util.js';
import { HTTP_STATUS } from './constants/index.js';
import apiRoutes from './routes/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Security HTTP headers
app.use(helmet());

// CORS Configuration
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// HTTP request logger
app.use(
  morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined', {
    stream: {
      write: (message) => logger.http(message.trim()),
    },
  })
);

// Body parsing with size limits to prevent payload abuse
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Cookie Parser for HTTP-only JWTs
app.use(cookieParser());

// Rate Limiter
app.use('/api', globalRateLimiter);

// Swagger Documentation UI
try {
  const swaggerDoc = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../swagger.json'), 'utf8')
  );
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));
} catch (e) {
  logger.warn('Swagger documentation file not loaded: ' + e.message);
}

// Health check endpoint
app.get('/api/v1/health', (req, res) => {
  const dbState = ['disconnected', 'connected', 'connecting', 'disconnecting'][mongoose.connection.readyState];
  return sendResponse(res, HTTP_STATUS.OK, 'API service is operational', {
    uptime: `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString(),
    databaseStatus: dbState,
    environment: env.NODE_ENV,
  });
});

// Mount /api/v1 routes
app.use('/api/v1', apiRoutes);

// Root ping
app.get('/', (req, res) => {
  return sendResponse(res, HTTP_STATUS.OK, 'Task Management Backend API is active. Go to /api/v1/health.');
});

// Centralized 404 handler
app.use(notFoundHandler);

// Centralized error handler
app.use(errorHandler);

export default app;
