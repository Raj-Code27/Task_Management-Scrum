import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { logger } from './config/logger.js';
import mongoose from 'mongoose';

const startServer = async () => {
  // Connect to Database
  await connectDB();

  const server = app.listen(env.PORT, () => {
    logger.info(`🚀 Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    logger.info(`🔗 Health check available at: http://localhost:${env.PORT}/api/v1/health`);
  });

  // Graceful shutdown handling
  const shutdown = async (signal) => {
    logger.info(`🛑 Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      logger.info('🛑 HTTP server closed.');
      try {
        await mongoose.connection.close();
        logger.info('🛑 MongoDB connection closed.');
        process.exit(0);
      } catch (err) {
        logger.error(`Error closing MongoDB connection: ${err.message}`);
        process.exit(1);
      }
    });

    // Force close if graceful fails
    setTimeout(() => {
      logger.error('❌ Force shutdown after timeout');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason, promise) => {
    logger.error(`❌ Unhandled Rejection at: ${promise}, reason: ${reason}`);
  });

  process.on('uncaughtException', (error) => {
    logger.error(`❌ Uncaught Exception: ${error.message}\n${error.stack}`);
    process.exit(1);
  });
};

startServer();
