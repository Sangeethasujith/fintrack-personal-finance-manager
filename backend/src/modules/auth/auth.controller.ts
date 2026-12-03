import type { Request, Response } from 'express';
import { authService } from './auth.service.js';
import { AppError } from '../../utils/app-error.js';

export const authController = {
  async register(req: Request, res: Response) {
    const body = req.body ?? {};
    const { name, email, password } = body;

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string'
    ) {
      throw new AppError('Name, email and password are required.', 400);
    }

    if (name.trim().length > 80) {
      throw new AppError('Name cannot exceed 80 characters.', 400);
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      throw new AppError('Invalid email address.', 400);
    }

    if (password.length < 8) {
      throw new AppError('Password must contain at least 8 characters.', 400);
    }

    const result = await authService.register(name.trim(), email, password);

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: result
    });
  },

  async login(req: Request, res: Response) {
    const body = req.body ?? {};
    const { email, password } = body;

    if (
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      throw new AppError('Email and password are required.', 400);
    }

    const result = await authService.login(email, password);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result
    });
  },

  async me(_req: Request, res: Response) {
    const userId = Number(res.locals.userId);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      throw new AppError('Invalid authenticated user.', 401);
    }

    const user = await authService.getProfile(userId);

    return res.status(200).json({
      success: true,
      data: user
    });
  }
};
