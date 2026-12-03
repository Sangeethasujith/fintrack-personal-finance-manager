
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error.js';

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
) {
 if (res.headersSent) {
    return next(error);
  }
  
  // Invalid JSON sent to express.json().
  if (
    error &&
    typeof error === 'object' &&
    'type' in error &&
    error.type === 'entity.parse.failed'
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request body.'
    });
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message
    });
  }

  // Support existing service and validation errors that expose statusCode.
  if (
    error &&
    typeof error === 'object' &&
    'statusCode' in error &&
    typeof error.statusCode === 'number' &&
    Number.isInteger(error.statusCode) &&
    error.statusCode >= 400 &&
    error.statusCode <= 599 &&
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
