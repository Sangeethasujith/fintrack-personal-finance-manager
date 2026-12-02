 
import { Request, Response } from 'express';
import * as budgetService from './budget.service.js';
import {  
  parseBudgetId,
  validateBudgetBody
} from './budget.validation.js';
import { AppError } from '../../utils/app-error.js';

function getUserId(res: Response): number {
  const userId = Number(res.locals.userId);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  return userId;
}

function sendError(res: Response, error: unknown) {
  const knownError = error as {
    statusCode?: number;
    message?: string;
  };

  const statusCode = knownError.statusCode ?? 500;

  if (statusCode === 500) {
    console.error('Budget API error:', error);
  }

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? 'An unexpected error occurred.'
        : knownError.message
  });
}

export async function create(req: Request, res: Response) {
  try {
    const userId = getUserId(res);
    const data = validateBudgetBody(req.body as Record<string, unknown>);

    const budget = await budgetService.createBudget(
      userId,
      data as {
        amount: string;
        month: number;
        year: number;
        categoryId: number | null;
      }
    );

    return res.status(201).json({
      success: true,
      message: 'Budget created successfully.',
      data: budget
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function getAll(req: Request, res: Response) {
  try {
    const userId = getUserId(res);

    const month = Number(req.query.month);
    const year = Number(req.query.year);

    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new AppError('A valid month query parameter is required.', 400);
    }

    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      throw new AppError('A valid year query parameter is required.', 400);
    }

    const budgets = await budgetService.getBudgets(userId, month, year);

    return res.status(200).json({
      success: true,
      message: 'Budgets retrieved successfully.',
      data: budgets
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function getOne(req: Request, res: Response) {
  try {
    const userId = getUserId(res);
  const id = parseBudgetId(String(req.params.id));

    const budget = await budgetService.getBudgetById(id, userId);

    return res.status(200).json({
      success: true,
      message: 'Budget retrieved successfully.',
      data: budget
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function update(req: Request, res: Response) {
  try {
    const userId = getUserId(res);
    const id = parseBudgetId(String(req.params.id));

    const data = validateBudgetBody(
      req.body as Record<string, unknown>,
      true
    );

    const budget = await budgetService.updateBudget(
      id,
      userId,
      data
    );

    return res.status(200).json({
      success: true,
      message: 'Budget updated successfully.',
      data: budget
    });
  } catch (error) {
    return sendError(res, error);
  }
}

export async function remove(req: Request, res: Response) {
  try {
    const userId = getUserId(res);
    const id = parseBudgetId(String(req.params.id));

    await budgetService.deleteBudget(id, userId);

    return res.status(200).json({
      success: true,
      message: 'Budget deleted successfully.'
    });
  } catch (error) {
    return sendError(res, error);
  }
}
