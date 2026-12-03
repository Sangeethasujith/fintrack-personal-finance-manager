
import * as dashboardRepository from './dashboard.repository.js';

// Convert Prisma Decimal values into numbers for API responses.
const toNumber = (value: unknown): number => {
  return Number(value ?? 0);
};

// Generate UTC date boundaries for a selected month.
const getMonthRange = (month: number, year: number) => {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error('Invalid month. Month must be between 1 and 12.');
  }

  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new Error('Invalid year.');
  }

  return {
    startDate: new Date(Date.UTC(year, month - 1, 1)),
    endDate: new Date(Date.UTC(year, month, 1))
  };
};

// 1. Monthly financial summary
export const getSummary = async (
  userId: number,
  month: number,
  year: number
) => {
  const { startDate, endDate } = getMonthRange(month, year);

  const groupedData = await dashboardRepository.getMonthlySummary(
    userId,
    startDate,
    endDate
  );

  const incomeGroup = groupedData.find(item => item.type === 'INCOME');
  const expenseGroup = groupedData.find(item => item.type === 'EXPENSE');

  const totalIncome = toNumber(incomeGroup?._sum.amount);
  const totalExpenses = toNumber(expenseGroup?._sum.amount);

  const netBalance = totalIncome - totalExpenses;

  const savingsRate =
    totalIncome > 0
      ? (netBalance / totalIncome) * 100
      : 0;

  return {
    month,
    year,
    totalIncome,
    totalExpenses,
    netBalance,
    savingsRate: Number(savingsRate.toFixed(2))
  };
};

// 2. Monthly income and expense trends
export const getTrends = async (
  userId: number,
  months: number
) => {
  if (!Number.isInteger(months) || months < 1 || months > 12) {
    throw new Error('Months must be between 1 and 12.');
  }

  const now = new Date();

  const currentMonth = now.getUTCMonth() + 1;
  const currentYear = now.getUTCFullYear();

  const startDate = new Date(
    Date.UTC(currentYear, currentMonth - months, 1)
  );

  const endDate = new Date(
    Date.UTC(currentYear, currentMonth, 1)
  );

  const transactions =
    await dashboardRepository.getTransactionsForTrends(
      userId,
      startDate,
      endDate
    );

  const monthlyData = new Map<
    string,
    { income: number; expenses: number }
  >();

  // Initialize all months, including months with no transactions.
  for (let i = 0; i < months; i++) {
    const date = new Date(
      Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth() + i, 1)
    );

    const key = `${date.getUTCFullYear()}-${String(
      date.getUTCMonth() + 1
    ).padStart(2, '0')}`;

    monthlyData.set(key, {
      income: 0,
      expenses: 0
    });
  }

  // Add transaction amounts to their respective months.
  for (const transaction of transactions) {
    const date = new Date(transaction.transactionDate);

    const key = `${date.getUTCFullYear()}-${String(
      date.getUTCMonth() + 1
    ).padStart(2, '0')}`;

    const monthData = monthlyData.get(key);

    if (!monthData) continue;

    if (transaction.type === 'INCOME') {
      monthData.income += toNumber(transaction.amount);
    } else {
      monthData.expenses += toNumber(transaction.amount);
    }
  }

  return Array.from(monthlyData.entries()).map(([key, value]) => ({
    month: key,
    income: Number(value.income.toFixed(2)),
    expenses: Number(value.expenses.toFixed(2)),
    netBalance: Number(
      (value.income - value.expenses).toFixed(2)
    )
  }));
};

// 3. Expense breakdown by category
export const getExpensesByCategory = async (
  userId: number,
  month: number,
  year: number
) => {
  const { startDate, endDate } = getMonthRange(month, year);

  const categories =
    await dashboardRepository.getExpensesByCategory(
      userId,
      startDate,
      endDate
    );

  const totalExpenses = categories.reduce(
    (total, category) => total + toNumber(category.total),
    0
  );

  return categories.map(category => {
    const amount = toNumber(category.total);

    const percentage =
      totalExpenses > 0
        ? (amount / totalExpenses) * 100
        : 0;

    return {
      categoryId: category.categoryId,
      categoryName: category.categoryName,
      amount,
      percentage: Number(percentage.toFixed(2))
    };
  });
};

// 4. Recent transactions
export const getRecentTransactions = async (
  userId: number,
  limit: number
) => {
  if (!Number.isInteger(limit) || limit < 1 || limit > 20) {
    throw new Error('Transaction limit must be between 1 and 20.');
  }

  return dashboardRepository.getRecentTransactions(userId, limit);
};

// 5. Budget overview
export const getBudgetOverview = async (
  userId: number,
  month: number,
  year: number
) => {
  const { budgets, expenses } =
    await dashboardRepository.getBudgetOverviewData(
      userId,
      month,
      year
    );

  const totalExpenses = expenses.reduce(
    (total, expense) => total + toNumber(expense.amount),
    0
  );

  const budgetItems = budgets.map(budget => {
    const budgetAmount = toNumber(budget.amount);

    const spent =
      budget.categoryId === null
        ? totalExpenses
        : expenses
            .filter(expense => expense.categoryId === budget.categoryId)
            .reduce(
              (total, expense) => total + toNumber(expense.amount),
              0
            );

    const remaining = budgetAmount - spent;

    const percentage =
      budgetAmount > 0
        ? (spent / budgetAmount) * 100
        : 0;

    const status =
      percentage >= 100
        ? 'EXCEEDED'
        : percentage >= 80
          ? 'WARNING'
          : 'SAFE';

    return {
      id: budget.id,
      amount: budgetAmount,
      categoryId: budget.categoryId,
      categoryName: budget.category?.name ?? 'Overall Monthly Budget',
      spent: Number(spent.toFixed(2)),
      remaining: Number(remaining.toFixed(2)),
      percentage: Number(percentage.toFixed(2)),
      status
    };
  });

  // Avoid double-counting category budgets when an overall
  // monthly budget is also configured.
  const overallBudget = budgetItems.find(
    budget => budget.categoryId === null
  );

  const totalBudget = overallBudget
    ? overallBudget.amount
    : budgetItems.reduce(
        (total, budget) => total + budget.amount,
        0
      );

  const totalSpent = overallBudget
    ? totalExpenses
    : budgetItems.reduce(
        (total, budget) => total + budget.spent,
        0
      );

  return {
    month,
    year,
    totalBudget: Number(totalBudget.toFixed(2)),
    totalSpent: Number(totalSpent.toFixed(2)),
    totalRemaining: Number((totalBudget - totalSpent).toFixed(2)),
    budgets: budgetItems
  };
};
