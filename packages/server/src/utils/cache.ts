import { getRedisReady } from '../config/redis.js';
import { logger } from './logger.js';

/** Minimum TTL for any cache write (seconds). Never store keys without expiry. */
export const MIN_CACHE_TTL_SECONDS = 1;

/**
 * Default TTL when callers pass an invalid value.
 * Keep in sync with REDIS_TTL_SKILLS default in config.
 */
export const DEFAULT_CACHE_TTL_SECONDS = 3600;

function normalizeTtl(ttlSeconds: number): number {
  if (!Number.isFinite(ttlSeconds) || ttlSeconds < MIN_CACHE_TTL_SECONDS) {
    logger.warn(
      { ttlSeconds, fallback: DEFAULT_CACHE_TTL_SECONDS },
      'invalid cache TTL — using default (writes must always expire)',
    );
    return DEFAULT_CACHE_TTL_SECONDS;
  }
  return Math.floor(ttlSeconds);
}

export async function getJson<T>(key: string): Promise<T | null> {
  try {
    const redis = await getRedisReady();
    if (!redis) return null;
    const raw = await redis.get(key);
    if (raw == null) return null;
    return JSON.parse(raw) as T;
  } catch (err: any) {
    logger.warn({ err: err?.message, key }, 'cache get failed');
    return null;
  }
}

/**
 * Write JSON to Redis. Always sets EX — permanent keys are not allowed.
 */
export async function setJson(
  key: string,
  value: unknown,
  ttlSeconds: number,
): Promise<void> {
  try {
    const redis = await getRedisReady();
    if (!redis) return;
    const ttl = normalizeTtl(ttlSeconds);
    const payload = JSON.stringify(value);
    await redis.set(key, payload, 'EX', ttl);
  } catch (err: any) {
    logger.warn({ err: err?.message, key }, 'cache set failed');
  }
}

export async function deleteByPattern(pattern: string): Promise<number> {
  try {
    const redis = await getRedisReady();
    if (!redis) return 0;

    let cursor = '0';
    let removed = 0;
    do {
      const [next, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
      cursor = next;
      if (keys.length > 0) {
        removed += await redis.del(...keys);
      }
    } while (cursor !== '0');

    return removed;
  } catch (err: any) {
    logger.warn({ err: err?.message, pattern }, 'cache deleteByPattern failed');
    return 0;
  }
}

// ---- Skills catalog keys (categories + statements only) ----

export const SkillCacheKeys = {
  categories: 'gp:skills:categories',
  statementsAll: 'gp:skills:statements:all',
  statementsByCategory: (categoryId: string) =>
    `gp:skills:statements:cat:${categoryId}`,
} as const;

export async function invalidateSkillCatalogCache(): Promise<number> {
  const removed = await deleteByPattern('gp:skills:*');
  if (removed > 0) {
    logger.info({ removed }, 'skill catalog cache invalidated');
  }
  return removed;
}
