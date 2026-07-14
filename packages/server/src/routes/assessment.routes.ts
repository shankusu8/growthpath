import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as assessmentController from '../controllers/assessment.controller.js';

const router = Router();

router.use(authenticate);

const createSchema = z.object({
  mode: z.enum(['quick', 'mode2']),
});

const statementSchema = z.object({
  statementId: z.string().uuid(),
  proficiency: z.number().int().min(1).max(5),
  enjoyment: z.number().int().min(1).max(5),
});

const ratingSchema = z.object({
  skillId: z.string().uuid(),
  proficiency: z.number().int().min(1).max(10),
  enjoyment: z.number().int().min(1).max(10),
});

router.post('/', validate(createSchema), assessmentController.create);
router.post('/:id/statements', validate(statementSchema), assessmentController.submitStatement);
router.post('/:id/ratings', validate(ratingSchema), assessmentController.submitRating);
router.post('/:id/complete', assessmentController.complete);
router.get('/:id/report', assessmentController.getReport);
router.get('/:id/statements', assessmentController.getProgress);
router.get('/', assessmentController.listMine);

export default router;
