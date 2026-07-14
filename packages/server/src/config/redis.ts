import Redis from 'ioredis';
import { config } from './index.js';
import { logger } from '../utils/logger.js';

let client: Redis | null = null;

function createClient(): Redis {
  const redis = new Redis({
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password || undefined,
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    connectTimeout: 2000,
    retryStrategy(times) {
      if (times > 3) return null;
      return Math.min(times * 200, 1000);
    },
  });

  redis.on('connect', () => {
    logger.info(
      { host: config.redis.host, port: config.redis.port },
      'Redis connected',
    );
  });

  redis.on('error', (err) => {
    logger.warn({ err: err.message }, 'Redis error — cache disabled');
  });

  return redis;
}

/** Returns a ready Redis client, or null when unavailable (callers degrade to DB). */
export async function getRedisReady(): Promise<Redis | null> {
  if (!client) {
    client = createClient();
  }

  try {
    const status = client.status;
    if (status === 'wait' || status === 'end' || status === 'close') {
      await client.connect();
    }
    await client.ping();
    return client;
  } catch {
    return null;
  }
}

export async function closeRedis(): Promise<void> {
  if (!client) return;
  try {
    await client.quit();
  } catch {
    client.disconnect();
  } finally {
    client = null;
  }
}
