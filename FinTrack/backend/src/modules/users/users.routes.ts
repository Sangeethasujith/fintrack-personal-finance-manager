
import { Router } from 'express';
import { usersController } from './users.controller.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';

const router = Router();

router.use(authenticateToken);

router.get('/profile', usersController.getProfile);
router.put('/profile', usersController.updateProfile);

export default router;