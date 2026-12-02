
import prisma from '../../config/prisma.js';

// 1. Financial summary for a selected month
export const getMonthlySummary = async (
  userId: number,
  startDate: Date,
  endDate: Date
) => {
  return prisma.transaction.groupBy({
    by: ['type'],
    where: {
      userId,
      transactionDate: {
        gte: startDate,
        lt: endDate
      }
    },
    _sum: {
      amount: true
    }
  });
};

// 2. Transactions used for monthly trend calculations
export const getTransactionsForTrends = async (
  userId: number,
  startDate: Date,
  endDate: Date
) => {
  return prisma.transaction.findMany({
    where: {
      userId,
      transactionDate: {
        gte: startDate,
        lt: endDate
      }
    },
    select: {
      amount: true,
      type: true,
      transactionDate: true
    },
    orderBy: {
      transactionDate: 'asc'
    }
  });
};

// 3. Expense totals grouped by category
export const getExpensesByCategory = async (
  userId: number,
  startDate: Date,
  endDate: Date
) => {
  const groupedExpenses = await prisma.transaction.groupBy({
    by: ['categoryId'],
    where: {
      userId,
      type: 'EXPENSE',
      transactionDate: {
        gte: startDate,
        lt: endDate
      }
    },
    _sum: {
      amount: true
    },
    orderBy: {
      _sum: {
        amount: 'desc'
      }
    }
  });

  const categoryIds = groupedExpenses.map(item => item.categoryId);

  const categories = await prisma.category.findMany({
    where: {
      id: {
        in: categoryIds
      }
    },
    select: {
      id: true,
      name: true
    }
  });

  return groupedExpenses.map(item => ({
    categoryId: item.categoryId,
    categoryName:
      categories.find(c => c.id === item.categoryId)?.name ?? 'Unknown',
    total: item._sum.amount ?? 0
  }));
};

// 4. Recent transactions
export const getRecentTransactions = async (
  userId: number,
  limit: number
) => {
  return prisma.transaction.findMany({
    where: {
      userId
    },
    include: {
      category: true
    },
    orderBy: [
      {
        transactionDate: 'desc'
      },
      {
        id: 'desc'
      }
    ],
    take: limit
  });
};

// 5. Budget overview data for a selected month
export const getBudgetOverviewData = async (
  userId: number,
  month: number,
  year: number
) => {
  const startDate = new Date(Date.UTC(year, month - 1, 1));
  const endDate = new Date(Date.UTC(year, month, 1));

  const [budgets, expenses] = await Promise.all([
    prisma.budget.findMany({
      where: {
        userId,
        month,
        year
      },
      include: {
        category: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    }),

    prisma.transaction.findMany({
      where: {
        userId,
        type: 'EXPENSE',
        transactionDate: {
          gte: startDate,
          lt: endDate
        }
      },
      select: {
        amount: true,
        categoryId: true
      }
    })
  ]);

  return {
    budgets,
    expenses
  };
};
