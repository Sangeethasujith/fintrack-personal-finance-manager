
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error.js';

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message
    });
  }

  // Support existing custom errors with statusCode
  if (
    error &&
    typeof error === 'object' &&
    'statusCode' in error &&
    typeof error.statusCode === 'number' &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message
    });
  }

  console.error('Unhandled API error:', error);

  return res.status(500).json({
    success: false,
    message: 'An unexpected error occurred.'
  });
}