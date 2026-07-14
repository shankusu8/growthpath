import type { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.register(req.body);
    sendSuccess(res, result, 201);
  } catch (err: any) {
    if (err.code === 'EMAIL_EXISTS') {
      sendError(res, 409, 'EMAIL_EXISTS', err.message);
    } else {
      next(err);
    }
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.login(req.body);
    sendSuccess(res, result);
  } catch (err: any) {
    if (err.code === 'INVALID_CREDENTIALS') {
      sendError(res, 401, 'INVALID_CREDENTIALS', err.message);
    } else {
      next(err);
    }
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.refresh(req.body.refreshToken);
    sendSuccess(res, result);
  } catch (err: any) {
    sendError(res, 401, 'INVALID_REFRESH_TOKEN', err.message);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    await authService.logout(req.body.refreshToken);
    sendSuccess(res, { message: '已退出登录' });
  } catch (err) {
    next(err);
  }
}
