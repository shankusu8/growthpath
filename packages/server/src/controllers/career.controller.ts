import type { Request, Response, NextFunction } from 'express';
import * as careerService from '../services/career.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    const careers = await careerService.list();
    sendSuccess(res, careers);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const career = await careerService.getById(req.params.id as string);
    if (!career) {
      sendError(res, 404, 'NOT_FOUND', '职业路径不存在');
      return;
    }
    sendSuccess(res, career);
  } catch (err) {
    next(err);
  }
}
