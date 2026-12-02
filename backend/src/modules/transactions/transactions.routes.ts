
import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { asyncHandler } from '../../middleware/async-handler.js';
import * as transactionController from './transactions.controller.js';

const router = Router();

router.use(authenticateToken);

// Keep export before /:id
router.get(
  '/export',
  asyncHandler(transactionController.exportTransactions)
);

router.post(
  '/',
  asyncHandler(transactionController.create)
);

router.get(
  '/',
  asyncHandler(transactionController.getAll)
);

router.get(
  '/:id',
  asyncHandler(transactionController.getById)
);

router.put(
  '/:id',
  asyncHandler(transactionController.update)
);

router.delete(
  '/:id',
  asyncHandler(transactionController.deleteTransaction)
);

export default router;