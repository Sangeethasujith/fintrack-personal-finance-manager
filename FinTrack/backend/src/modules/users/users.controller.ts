import { Request, Response } from 'express';
import { usersService } from './users.service.js';

function handleError(error: unknown, res: Response) {
  console.error('Users module error:', error);

  if (
    error instanceof Error &&
    'statusCode' in error &&
    typeof error.statusCode === 'number'
  ) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message
    });
  }

  return res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
}

export const usersController = {
  async getProfile(req: Request, res: Response) {
    try {
      const userId = res.locals.userId;

      const user = await usersService.getProfile(userId);

      return res.status(200).json({
        success: true,
        message: 'Profile retrieved successfully',
        data: user
      });
    } catch (error) {
      return handleError(error, res);
    }
  },

  async updateProfile(req: Request, res: Response) {
    try {
      const userId = res.locals.userId;

      const user = await usersService.updateProfile(
        userId,
        req.body?.name
      );

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: user
      });
    } catch (error) {
      return handleError(error, res);
    }
  }
};