 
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

export async function create(req: Request, res: Response) {
  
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
  }

export async function getAll(req: Request, res: Response) {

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
  } 

export async function getOne(req: Request, res: Response) {

    const userId = getUserId(res);
  const id = parseBudgetId(String(req.params.id));

    const budget = await budgetService.getBudgetById(id, userId);

    return res.status(200).json({
      success: true,
      message: 'Budget retrieved successfully.',
      data: budget
    });  
}

export async function update(req: Request, res: Response) {
  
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
}

export async function remove(req: Request, res: Response) {

    const userId = getUserId(res);
    const id = parseBudgetId(String(req.params.id));

    await budgetService.deleteBudget(id, userId);

    return res.status(200).json({
      success: true,
      message: 'Budget deleted successfully.'
    });  
}
