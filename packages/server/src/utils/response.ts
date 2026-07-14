import type { Response } from 'express';
import type { ApiResponse, PaginationMeta } from '@growthpath/shared';

export function sendSuccess<T>(res: Response, data: T, statusCode = 200): void {
  const body: ApiResponse<T> = { success: true, data };
  res.status(statusCode).json(body);
}

export function sendPaginated<T>(
  res: Response,
  data: T,
  pagination: PaginationMeta,
  statusCode = 200,
): void {
  const body: ApiResponse<T> = { success: true, data, pagination };
  res.status(statusCode).json(body);
}

export function sendError(
  res: Response,
  statusCode: number,
  code: string,
  message: string,
): void {
  const body: ApiResponse = {
    success: false,
    error: { code, message },
  };
  res.status(statusCode).json(body);
}
