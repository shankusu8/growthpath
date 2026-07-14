import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as avoidController from '../controllers/avoid.controller.js';

const router = Router();

router.use(authenticate);

const createSchema = z.object({
  name: z.string().min(1).max(50),
  reason: z.string().max(500).optional(),
  type: z.enum(['skill', 'career']),
});

router.get('/', avoidController.listMine);
router.post('/', validate(createSchema), avoidController.create);
router.delete('/:id', avoidController.remove);

export default router;
