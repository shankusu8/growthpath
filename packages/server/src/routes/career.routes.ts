import { Router } from 'express';
import * as careerController from '../controllers/career.controller.js';

const router = Router();

router.get('/', careerController.list);
router.get('/:id', careerController.getById);

export default router;
