import type { Request, Response, NextFunction } from 'express';
import * as avoidService from '../services/avoid.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export async function listMine(req: Request, res: Response, next: NextFunction) {
  try {
    const items = await avoidService.listByUser(req.currentUser!.sub);
    sendSuccess(res, items);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const item = await avoidService.create(req.currentUser!.sub, req.body);
    sendSuccess(res, item, 201);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await avoidService.remove(req.currentUser!.sub, req.params.id as string);
    sendSuccess(res, { message: '已删除' });
  } catch (err: any) {
    if (err.code === 'NOT_FOUND') {
      sendError(res, 404, 'NOT_FOUND', err.message);
    } else {
      next(err);
    }
  }
}
