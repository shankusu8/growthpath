import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';
import { logger } from './utils/logger.js';

const app = express();

// ---- Security Middleware ----
app.use(helmet());
app.use(cors({ origin: config.cors.origin, credentials: true }));

// ---- Rate Limiting ----
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMIT', message: '请求过于频繁，请稍后再试' },
  },
});
app.use('/api', globalLimiter);

// ---- Body Parsing ----
app.use(express.json({ limit: '1mb' }));

// ---- Request Logging ----
app.use((req, _res, next) => {
  logger.info({ method: req.method, url: req.url, ip: req.ip }, 'request');
  next();
});

// ---- Routes ----
app.use('/api', routes);

// ---- Health Check ----
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ---- Error Handler (must be last) ----
app.use(errorHandler);

export default app;
