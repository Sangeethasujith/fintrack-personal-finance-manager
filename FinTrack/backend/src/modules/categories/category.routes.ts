
import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { asyncHandler } from '../../middleware/async-handler.js';
import * as categoryController from './category.controller.js';

const router = Router();

router.use(authenticateToken);

router.get('/', asyncHandler(categoryController.getAll));
router.post('/', asyncHandler(categoryController.create));
router.put('/:id', asyncHandler(categoryController.update));
router.delete('/:id', asyncHandler(categoryController.remove));

export default router;