
import { Prisma } from '@prisma/client';
import * as repository from './budget.repository.js';
import {
  BudgetInput,
  BudgetValidationError
} from './budget.validation.js';

export class BudgetNotFoundError extends Error {
  statusCode = 404;

  constructor() {
    super('Budget not found.');
  }
}

export class BudgetConflictError extends Error {
  statusCode = 409;

  constructor(message: string) {
    super(message);
  }
}

async function validateCategory(
  categoryId: number | null,
  userId: number
) {
  if (categoryId === null) return;

  const category = await repository.findAccessibleExpenseCategory(
    categoryId,
    userId
  );

  if (!category) {
    throw new BudgetValidationError(
      'Category does not exist, is not accessible, or is not an expense category.'
    );
  }
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  );
}

async function ensureNoDuplicate(
  userId: number,
  month: number,
  year: number,
  categoryId: number | null,
  excludeId?: number
) {
  const duplicate = await repository.findDuplicate(
    userId,
    month,
    year,
    categoryId,
    excludeId
  );

  if (duplicate) {
    throw new BudgetConflictError(
      categoryId === null
        ? 'An overall budget already exists for this month.'
        : 'A budget already exists for this category and month.'
    );
  }
}

export async function createBudget(
  userId: number,
  data: BudgetInput
) {
  await validateCategory(data.categoryId, userId);

  await ensureNoDuplicate(
    userId,
    data.month,
    data.year,
    data.categoryId
  );

  try {
    return await repository.create(userId, data);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new BudgetConflictError(
        'A budget already exists for this month and category.'
      );
    }

    throw error;
  }
}

export async function getBudgets(
  userId: number,
  month: number,
  year: number
) {
  const budgets = await repository.findAll(userId, month, year);

  return Promise.all(
    budgets.map(async (budget) => {
      const result = await repository.getMonthlyExpense(
        userId,
        budget.month,
        budget.year,
        budget.categoryId
      );

      const spent = result._sum.amount ?? new Prisma.Decimal(0);
      const remaining = budget.amount.minus(spent);

      const percentage = budget.amount.isZero()
        ? 0
        : spent.div(budget.amount).mul(100).toNumber();

      return {
        ...budget,
        spent,
        remaining,
        percentage: Number(percentage.toFixed(2)),
        status:
          percentage >= 100
            ? 'EXCEEDED'
            : percentage >= 80
              ? 'WARNING'
              : 'SAFE'
      };
    })
  );
}

export async function getBudgetById(id: number, userId: number) {
  const budget = await repository.findById(id, userId);

  if (!budget) {
    throw new BudgetNotFoundError();
  }

  const result = await repository.getMonthlyExpense(
    userId,
    budget.month,
    budget.year,
    budget.categoryId
  );

  const spent = result._sum.amount ?? new Prisma.Decimal(0);
  const remaining = budget.amount.minus(spent);
  const percentage = spent.div(budget.amount).mul(100).toNumber();

  return {
    ...budget,
    spent,
    remaining,
    percentage: Number(percentage.toFixed(2)),
    status:
      percentage >= 100
        ? 'EXCEEDED'
        : percentage >= 80
          ? 'WARNING'
          : 'SAFE'
  };
}

export async function updateBudget(
  id: number,
  userId: number,
  data: Partial<BudgetInput>
) {
  const existing = await repository.findById(id, userId);

  if (!existing) {
    throw new BudgetNotFoundError();
  }

  const nextCategoryId =
    data.categoryId !== undefined
      ? data.categoryId
      : existing.categoryId;

  const nextMonth = data.month ?? existing.month;
  const nextYear = data.year ?? existing.year;

  await validateCategory(nextCategoryId, userId);

  await ensureNoDuplicate(
    userId,
    nextMonth,
    nextYear,
    nextCategoryId,
    id
  );

  try {
    await repository.update(id, userId, data);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new BudgetConflictError(
        'A budget already exists for this month and category.'
      );
    }

    throw error;
  }

  return getBudgetById(id, userId);
}

export async function deleteBudget(id: number, userId: number) {
  const result = await repository.deleteById(id, userId);

  if (result.count === 0) {
    throw new BudgetNotFoundError();
  }

  return true;
}
