
import prisma from '../../config/prisma.js';

export const findAll = async (userId: number) => {
  return prisma.category.findMany({
    where: {
      OR: [
        { userId: null },
        { userId }
      ]
    },
    orderBy: {
      name: 'asc'
    }
  });
};

// Find a duplicate shared or user-owned category.
export const findDuplicate = async (
  name: string,
  type: 'INCOME' | 'EXPENSE',
  userId: number,
  excludeId?: number
) => {
  return prisma.category.findFirst({
    where: {
      name: {
        equals: name,
        mode: 'insensitive'
      },
      type,
      OR: [
        { userId: null },
        { userId }
      ],
      ...(excludeId ? { id: { not: excludeId } } : {})
    }
  });
};

// Only find categories owned by this user.
export const findOwnedById = async (id: number, userId: number) => {
  return prisma.category.findFirst({
    where: {
      id,
      userId
    }
  });
};

export const create = async (
  name: string,
  type: 'INCOME' | 'EXPENSE',
  userId: number
) => {
  return prisma.category.create({
    data: {
      name,
      type,
      userId
    }
  });
};

export const update = async (
  id: number,
  userId: number,
  name: string
) => {
  return prisma.category.updateMany({
    where: {
      id,
      userId
    },
    data: {
      name
    }
  });
};

export const getDependencies = async (categoryId: number) => {
  const [transactionCount, budgetCount] = await Promise.all([
    prisma.transaction.count({
      where: { categoryId }
    }),
    prisma.budget.count({
      where: { categoryId }
    })
  ]);

  return { transactionCount, budgetCount };
};

export const deleteById = async (id: number, userId: number) => {
  return prisma.category.deleteMany({
    where: {
      id,
      userId
    }
  });
};
