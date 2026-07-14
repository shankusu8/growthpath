import type { Request, Response, NextFunction } from 'express';
import * as assessmentService from '../services/assessment.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await assessmentService.create(req.currentUser!.sub, req.body);
    sendSuccess(res, result, 201);
  } catch (err) {
    next(err);
  }
}

export async function submitStatement(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await assessmentService.submitStatement(
      req.currentUser!.sub,
      req.params.id as string,
      req.body,
    );
    sendSuccess(res, result, 201);
  } catch (err: any) {
    if (err.code === 'NOT_FOUND' || err.code === 'NOT_OWNER') {
      sendError(res, err.code === 'NOT_FOUND' ? 404 : 403, err.code, err.message);
    } else {
      next(err);
    }
  }
}

export async function submitRating(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await assessmentService.submitRating(
      req.currentUser!.sub,
      req.params.id as string,
      req.body,
    );
    sendSuccess(res, result, 201);
  } catch (err: any) {
    if (err.code === 'NOT_FOUND' || err.code === 'NOT_OWNER') {
      sendError(res, err.code === 'NOT_FOUND' ? 404 : 403, err.code, err.message);
    } else {
      next(err);
    }
  }
}

export async function complete(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await assessmentService.complete(req.currentUser!.sub, req.params.id as string);
    sendSuccess(res, report);
  } catch (err: any) {
    if (err.code === 'NOT_FOUND' || err.code === 'NOT_OWNER') {
      sendError(res, err.code === 'NOT_FOUND' ? 404 : 403, err.code, err.message);
    } else {
      next(err);
    }
  }
}

export async function getReport(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await assessmentService.getReport(req.currentUser!.sub, req.params.id as string);
    sendSuccess(res, report);
  } catch (err: any) {
    if (err.code === 'NOT_FOUND') {
      sendError(res, 404, 'NOT_FOUND', err.message);
    } else {
      next(err);
    }
  }
}

export async function getProgress(req: Request, res: Response, next: NextFunction) {
  try {
    const progress = await assessmentService.getProgress(
      req.currentUser!.sub,
      req.params.id as string,
    );
    sendSuccess(res, progress);
  } catch (err: any) {
    if (err.code === 'NOT_FOUND') {
      sendError(res, 404, 'NOT_FOUND', err.message);
    } else {
      next(err);
    }
  }
}

export async function listMine(req: Request, res: Response, next: NextFunction) {
  try {
    const assessments = await assessmentService.listByUser(req.currentUser!.sub);
    sendSuccess(res, assessments);
  } catch (err) {
    next(err);
  }
}
