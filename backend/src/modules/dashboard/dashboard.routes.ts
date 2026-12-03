
import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import * as dashboardController from './dashboard.controller.js';
import { asyncHandler } from '../../middleware/async-handler.js';

const router = Router();

router.use(authenticateToken);

router.get('/summary', asyncHandler(dashboardController.getSummary));
router.get('/trends', asyncHandler(dashboardController.getTrends));
router.get('/expenses-by-category', asyncHandler(dashboardController.getExpensesByCategory));
router.get('/recent-transactions', asyncHandler(dashboardController.getRecentTransactions));
router.get('/budget-overview', asyncHandler(dashboardController.getBudgetOverview));

export default router;
