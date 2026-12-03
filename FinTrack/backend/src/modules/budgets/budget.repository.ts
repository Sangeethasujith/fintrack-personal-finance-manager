
import { Prisma } from '@prisma/client';
import prisma from '../../config/prisma.js';

export async function findAccessibleExpenseCategory(
  categoryId: number,
  userId: number
) {
  return prisma.category.findFirst({
    where: {
      id: categoryId,
      type: 'EXPENSE',
      OR: [
        { userId: null },
        { userId }
      ]
    }
  });
}

export async function findDuplicate(
  userId: number,
  month: number,
  year: number,
  categoryId: number | null,
  excludeId?: number
) {
  return prisma.budget.findFirst({
    where: {
      userId,
      month,
      year,
      categoryId,
      ...(excludeId ? { NOT: { id: excludeId } } : {})
    }
  });
}

export async function create(
  userId: number,
  data: {
    amount: string;
    month: number;
    year: number;
    categoryId: number | null;
  }
) {
  return prisma.budget.create({
    data: {
      userId,
      amount: new Prisma.Decimal(data.amount),
      month: data.month,
      year: data.year,
      categoryId: data.categoryId
    },
    include: {
      category: true
    }
  });
}

export async function findAll(userId: number, month: number, year: number) {
  return prisma.budget.findMany({
    where: { userId, month, year },
    include: { category: true },
    orderBy: { createdAt: 'asc' }
  });
}

export async function findById(id: number, userId: number) {
  return prisma.budget.findFirst({
    where: { id, userId },
    include: { category: true }
  });
}

export async function update(
  id: number,
  userId: number,
  data: {
    amount?: string;
    month?: number;
    year?: number;
    categoryId?: number | null;
  }
) {
  return prisma.budget.updateMany({
    where: { id, userId },
    data: {
      ...(data.amount !== undefined
        ? { amount: new Prisma.Decimal(data.amount) }
        : {}),
      ...(data.month !== undefined ? { month: data.month } : {}),
      ...(data.year !== undefined ? { year: data.year } : {}),
      ...(data.categoryId !== undefined
        ? { categoryId: data.categoryId }
        : {})
    }
  });
}

export async function deleteById(id: number, userId: number) {
  return prisma.budget.deleteMany({
    where: { id, userId }
  });
}

export async function getMonthlyExpense(
  userId: number,
  month: number,
  year: number,
  categoryId: number | null
) {
  const startDate = new Date(Date.UTC(year, month - 1, 1));
  const endDate = new Date(Date.UTC(year, month, 1));

  return prisma.transaction.aggregate({
    where: {
      userId,
      type: 'EXPENSE',
      transactionDate: {
        gte: startDate,
        lt: endDate
      },
      ...(categoryId !== null ? { categoryId } : {})
    },
    _sum: {
      amount: true
    }
  });
}
