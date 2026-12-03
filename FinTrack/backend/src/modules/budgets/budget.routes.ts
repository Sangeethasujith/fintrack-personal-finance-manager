
import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import * as budgetController from './budget.controller.js';
import { asyncHandler } from '../../middleware/async-handler.js';

const router = Router();

router.use(authenticateToken);

router.post('/',asyncHandler(budgetController.create));
router.get('/', asyncHandler(budgetController.getAll));
router.get('/:id', asyncHandler(budgetController.getOne));
router.put('/:id', asyncHandler(budgetController.update));
router.delete('/:id', asyncHandler(budgetController.remove));

export default router;
