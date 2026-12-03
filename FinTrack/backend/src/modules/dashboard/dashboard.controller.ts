
import type { Request, Response } from 'express';
import * as dashboardService from './dashboard.service.js';

const getUserId = (res: Response): number => {
  const userId = Number(res.locals.userId);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error('Invalid authenticated user.');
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

const sendError = (res: Response, error: unknown) => {
  const message = error instanceof Error
    ? error.message
    : 'Unable to retrieve dashboard data.';

  const status = message === 'Invalid authenticated user.'
    ? 401
    : 400;

  return res.status(status).json({
    success: false,
    message
  });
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
  try {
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
  } catch (error) {
    console.error('Dashboard summary error:', error);
    return sendError(res, error);
  }
};

// GET /trends
export const getTrends = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(res);
    const months = getInteger(req.query.months, 6, 1, 12, 'Months');

    const data = await dashboardService.getTrends(userId, months);
    return sendSuccess(res, data, 'Dashboard trends retrieved.');
  } catch (error) {
    console.error('Dashboard trends error:', error);
    return sendError(res, error);
  }
};

// GET /expenses-by-category
export const getExpensesByCategory = async (
  req: Request,
  res: Response
) => {
  try {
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
  } catch (error) {
    console.error('Dashboard category error:', error);
    return sendError(res, error);
  }
};

// GET /recent-transactions
export const getRecentTransactions = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = getUserId(res);
    const limit = getInteger(req.query.limit, 5, 1, 20, 'Limit');

    const data = await dashboardService.getRecentTransactions(
      userId, limit
    );

    return sendSuccess(res, data, 'Recent transactions retrieved.');
  } catch (error) {
    console.error('Dashboard recent transactions error:', error);
    return sendError(res, error);
  }
};

// GET /budget-overview
export const getBudgetOverview = async (
  req: Request,
  res: Response
) => {
  try {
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
  } catch (error) {
    console.error('Dashboard budget error:', error);
    return sendError(res, error);
  }
};
