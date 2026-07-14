import type { Request, Response, NextFunction } from 'express';
import * as skillService from '../services/skill.service.js';
import { sendSuccess } from '../utils/response.js';

export async function getCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await skillService.getCategories();
    sendSuccess(res, categories);
  } catch (err) {
    next(err);
  }
}

export async function getSkills(req: Request, res: Response, next: NextFunction) {
  try {
    const categoryId = req.query.category_id as string | undefined;
    const skills = await skillService.getSkills(categoryId);
    sendSuccess(res, skills);
  } catch (err) {
    next(err);
  }
}

export async function getStatements(req: Request, res: Response, next: NextFunction) {
  try {
    const categoryId = req.query.category_id as string | undefined;
    const statements = await skillService.getStatements(categoryId);
    sendSuccess(res, statements);
  } catch (err) {
    next(err);
  }
}
