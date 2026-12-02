
import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import * as dashboardController from './dashboard.controller.js';

const router = Router();

router.use(authenticateToken);

router.get('/summary', dashboardController.getSummary);
router.get('/trends', dashboardController.getTrends);
router.get('/expenses-by-category', dashboardController.getExpensesByCategory);
router.get('/recent-transactions', dashboardController.getRecentTransactions);
router.get('/budget-overview', dashboardController.getBudgetOverview);

export default router;
