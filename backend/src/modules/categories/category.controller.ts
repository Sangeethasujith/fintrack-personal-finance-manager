
import type { Request, Response } from 'express';
import * as categoryService from './category.service.js';
import { AppError } from '../../utils/app-error.js';

// Get authenticated user ID
const getUserId = (res: Response): number => {
  const userId = Number(res.locals.userId);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  return userId;
};

// Get all categories
export const getAll = async (_req: Request, res: Response) => {
  const userId = getUserId(res);

  const categories = await categoryService.getAll(userId);

  return res.status(200).json({
    success: true,
    message: 'Categories retrieved successfully.',
    data: categories
  });
};

// Create category
export const create = async (req: Request, res: Response) => {
  const userId = getUserId(res);

  const category = await categoryService.create(
    userId,
    req.body?.name,
    req.body?.type
  );

  return res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    data: category
  });
};

// Update category
export const update = async (req: Request, res: Response) => {
  const userId = getUserId(res);

  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError('Invalid category ID.', 400);
  }

  const category = await categoryService.update(
    id,
    userId,
    req.body?.name
  );

  return res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    data: category
  });
};

// Delete category
export const remove = async (req: Request, res: Response) => {
  const userId = getUserId(res);

  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError('Invalid category ID.', 400);
  }

  await categoryService.remove(id, userId);

  return res.status(200).json({
    success: true,
    message: 'Category deleted successfully.'
  });
};