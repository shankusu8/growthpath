import rateLimit from 'express-rate-limit';

/**
 * Auth-specific rate limiter — stricter than global.
 * 10 requests per 60-second window.
 */
export const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'AUTH_RATE_LIMIT', message: '登录尝试过于频繁，请60秒后再试' },
  },
});
