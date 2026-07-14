import { Router } from 'express';
import * as skillController from '../controllers/skill.controller.js';

const router = Router();

router.get('/categories', skillController.getCategories);
router.get('/', skillController.getSkills);
router.get('/statements', skillController.getStatements);

export default router;
