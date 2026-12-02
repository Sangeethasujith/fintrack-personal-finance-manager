import { Request, Response } from 'express';

import * as transactionService from './transactions.service.js';
import * as transactionExportService from './transactions.export.service.js';

import {
  parseTransactionId,
  validateTransactionBody,
  ValidationError
} from './transactions.validation.js';

import { AppError } from '../../utils/app-error.js';

// Get authenticated user ID
function getUserId(res: Response): number {
  const userId = Number(res.locals.userId);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  return userId;
}

// Create transaction
export async function create(req: Request, res: Response) {
  const userId = getUserId(res);

  const data = validateTransactionBody(req.body);

  const transaction = await transactionService.create(
    userId,
    data as Parameters<typeof transactionService.create>[1]
  );

  return res.status(201).json({
    success: true,
    message: 'Transaction created successfully.',
    data: transaction
  });
}

// Get all transactions
export async function getAll(_req: Request, res: Response) {
  const userId = getUserId(res);

  const transactions = await transactionService.getAll(userId);

  return res.status(200).json({
    success: true,
    message: 'Transactions retrieved successfully.',
    data: transactions
  });
}

// Get transaction by ID
export async function getById(req: Request, res: Response) {
  const userId = getUserId(res);

  const rawId = req.params.id;

  if (typeof rawId !== 'string') {
    throw new ValidationError('Invalid transaction ID.');
  }

  const id = parseTransactionId(rawId);

  const transaction = await transactionService.getById(id, userId);

  return res.status(200).json({
    success: true,
    message: 'Transaction retrieved successfully.',
    data: transaction
  });
}

// Update transaction
export async function update(req: Request, res: Response) {
  const userId = getUserId(res);

  const rawId = req.params.id;

  if (typeof rawId !== 'string') {
    throw new ValidationError('Invalid transaction ID.');
  }

  const id = parseTransactionId(rawId);

  const data = validateTransactionBody(req.body, true);

  const transaction = await transactionService.update(
    id,
    userId,
    data
  );

  return res.status(200).json({
    success: true,
    message: 'Transaction updated successfully.',
    data: transaction
  });
}

// Delete transaction
export async function deleteTransaction(
  req: Request,
  res: Response
) {
  const userId = getUserId(res);

  const rawId = req.params.id;

  if (typeof rawId !== 'string') {
    throw new ValidationError('Invalid transaction ID.');
  }

  const id = parseTransactionId(rawId);

  await transactionService.remove(id, userId);

  return res.status(200).json({
    success: true,
    message: 'Transaction deleted successfully.'
  });
}

// Export transactions as CSV
export async function exportTransactions(
  req: Request,
  res: Response
) {
  const userId = getUserId(res);

  try {
    const csv = await transactionExportService.exportTransactions(
      userId,
      {
        startDate: req.query.startDate as string | undefined,
        endDate: req.query.endDate as string | undefined
      }
    );

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');

    res.setHeader(
      'Content-Disposition',
      'attachment; filename="fintrack-transactions.csv"'
    );

    return res.status(200).send('\uFEFF' + csv);

  } catch (error) {
    if (
      error instanceof Error &&
      ['INVALID_DATE', 'INVALID_DATE_RANGE'].includes(error.message)
    ) {
      throw new AppError(
        'Please provide a valid date range.',
        400
      );
    }

    throw error;
  }
}
