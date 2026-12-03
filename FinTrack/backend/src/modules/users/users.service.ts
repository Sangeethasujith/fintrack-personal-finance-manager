
import { usersRepository } from './users.repository.js';

export class UserServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = 'UserServiceError';
    this.statusCode = statusCode;
  }
}

export const usersService = {
  async getProfile(userId: number) {
    const user = await usersRepository.findProfileById(userId);

    if (!user) {
      throw new UserServiceError('User not found', 404);
    }

    return user;
  },

  async updateProfile(userId: number, name: unknown) {
    if (typeof name !== 'string') {
      throw new UserServiceError('Name is required', 400);
    }

    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      throw new UserServiceError(
        'Name must contain between 2 and 80 characters',
        400
      );
    }

    const user = await usersRepository.findProfileById(userId);

    if (!user) {
      throw new UserServiceError('User not found', 404);
    }

    return usersRepository.updateProfile(userId, trimmedName);
  }
};