import type { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';
import { sendError } from '../utils/response.js';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  logger.error({ err }, 'Unhandled error');

  if (res.headersSent) return;

  sendError(res, 500, 'INTERNAL_ERROR', '服务器内部错误，请稍后重试');
}
