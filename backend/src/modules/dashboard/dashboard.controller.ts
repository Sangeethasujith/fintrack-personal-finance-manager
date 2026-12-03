
import type { Request, Response } from 'express';
import * as dashboardService from './dashboard.service.js';
import { AppError } from '../../utils/app-error.js';

const getUserId = (res: Response): number => {
  const userId = Number(res.locals.userId);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  return userId;
};

const getInteger = (
  value: unknown,
  defaultValue: number,
  min: number,
  max: number,
  field: string
): number => {
  if (value === undefined) return defaultValue;

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw new Error(`${field} must be between ${min} and ${max}.`);
  }

  return parsed;
};

const sendSuccess = (res: Response, data: unknown, message: string) => {
  return res.status(200).json({
    success: true,
    message,
    data
  });
};

// GET /summary
export const getSummary = async (req: Request, res: Response) => {
     const userId = getUserId(res);
    const now = new Date();

    const month = getInteger(
      req.query.month,
      now.getUTCMonth() + 1,
      1, 12, 'Month'
    );

    const year = getInteger(
      req.query.year,
      now.getUTCFullYear(),
      2000, 2100, 'Year'
    );

    const data = await dashboardService.getSummary(userId, month, year);
    return sendSuccess(res, data, 'Dashboard summary retrieved.');
 };

// GET /trends
export const getTrends = async (req: Request, res: Response) => {
     const userId = getUserId(res);
    const months = getInteger(req.query.months, 6, 1, 12, 'Months');

    const data = await dashboardService.getTrends(userId, months);
    return sendSuccess(res, data, 'Dashboard trends retrieved.');
  };

// GET /expenses-by-category
export const getExpensesByCategory = async (
  req: Request,
  res: Response
) => {
  
    const userId = getUserId(res);
    const now = new Date();

    const month = getInteger(
      req.query.month, now.getUTCMonth() + 1, 1, 12, 'Month'
    );

    const year = getInteger(
      req.query.year, now.getUTCFullYear(), 2000, 2100, 'Year'
    );

    const data = await dashboardService.getExpensesByCategory(
      userId, month, year
    );

    return sendSuccess(res, data, 'Expense breakdown retrieved.');
  };

// GET /recent-transactions
export const getRecentTransactions = async (
  req: Request,
  res: Response
) => {
      const userId = getUserId(res);
    const limit = getInteger(req.query.limit, 5, 1, 20, 'Limit');

    const data = await dashboardService.getRecentTransactions(
      userId, limit
    );

    return sendSuccess(res, data, 'Recent transactions retrieved.');
  };

// GET /budget-overview
export const getBudgetOverview = async (
  req: Request,
  res: Response
) => {
     const userId = getUserId(res);
    const now = new Date();

    const month = getInteger(
      req.query.month, now.getUTCMonth() + 1, 1, 12, 'Month'
    );

    const year = getInteger(
      req.query.year, now.getUTCFullYear(), 2000, 2100, 'Year'
    );

    const data = await dashboardService.getBudgetOverview(
      userId, month, year
    );

    return sendSuccess(res, data, 'Budget overview retrieved.');
  };
