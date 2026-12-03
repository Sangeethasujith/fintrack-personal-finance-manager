
import prisma from '../../config/prisma.js';

export const usersRepository = {
  async findProfileById(userId: number) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true
      }
    });
  },

  async updateProfile(userId: number, name: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { name },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true
      }
    });
  }
};