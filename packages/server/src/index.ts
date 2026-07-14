import app from './app.js';
import { config } from './config/index.js';
import { closeRedis } from './config/redis.js';
import { logger } from './utils/logger.js';

const server = app.listen(config.port, () => {
  logger.info(`GrowthPath API server running on http://localhost:${config.port}`);
  logger.info(`Environment: ${config.env}`);
});

async function shutdown(signal: string) {
  logger.info(`${signal} received, shutting down gracefully...`);
  server.close(async () => {
    await closeRedis();
    logger.info('Server closed');
    process.exit(0);
  });
}

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

export default server;
