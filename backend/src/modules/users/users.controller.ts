import type { Request, Response } from 'express';
import { usersService } from './users.service.js';
import { AppError } from '../../utils/app-error.js';

function getUserId(res: Response): number {
  const userId = Number(res.locals.userId);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  return userId;
}

export const usersController = {
  async getProfile(_req: Request, res: Response) {
    const user = await usersService.getProfile(getUserId(res));

    return res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: user
    });
  },

  async updateProfile(req: Request, res: Response) {
    const user = await usersService.updateProfile(
      getUserId(res),
      req.body?.name
    );

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  }
};
