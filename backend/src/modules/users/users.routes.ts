
import { Router } from 'express';
import { usersController } from './users.controller.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { asyncHandler } from '../../middleware/async-handler.js';

const router = Router();

router.use(authenticateToken);

router.get('/profile', asyncHandler(usersController.getProfile));
router.put('/profile', asyncHandler(usersController.updateProfile));

export default router;