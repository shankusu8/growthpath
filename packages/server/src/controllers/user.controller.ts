import type { Request, Response, NextFunction } from 'express';
import * as userService from '../services/user.service.js';
import { sendSuccess } from '../utils/response.js';

export async function getMe(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.getById(req.currentUser!.sub);
    sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.update(req.currentUser!.sub, req.body);
    sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
}
