
export type BudgetInput = {
  amount: string;
  month: number;
  year: number;
  categoryId: number | null;
};

export class BudgetValidationError extends Error {
  statusCode = 400;

  constructor(message: string) {
    super(message);
    this.name = 'BudgetValidationError';
  }
}

export function parseBudgetId(value: string): number {
  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new BudgetValidationError('Invalid budget ID.');
  }

  return id;
}

export function validateBudgetBody(
  body: Record<string, unknown>,
  partial = false
): Partial<BudgetInput> {
  const result: Partial<BudgetInput> = {};

  if (!partial || body.amount !== undefined) {
    const amount = String(body.amount ?? '').trim();

    // Positive amount, maximum 10 digits before decimal and 2 after.
    if (!/^\d{1,10}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
      throw new BudgetValidationError(
        'Amount must be positive and have at most 2 decimal places.'
      );
    }

    result.amount = amount;
  }

  if (!partial || body.month !== undefined) {
    const month = Number(body.month);

    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new BudgetValidationError('Month must be between 1 and 12.');
    }

    result.month = month;
  }

  if (!partial || body.year !== undefined) {
    const year = Number(body.year);

    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      throw new BudgetValidationError('Enter a valid year between 2000 and 2100.');
    }

    result.year = year;
  }

  if (!partial || body.categoryId !== undefined) {
    if (body.categoryId === null || body.categoryId === '') {
      result.categoryId = null;
    } else {
      const categoryId = Number(body.categoryId);

      if (!Number.isSafeInteger(categoryId) || categoryId <= 0) {
        throw new BudgetValidationError(
          'Category ID must be a positive integer or null.'
        );
      }

      result.categoryId = categoryId;
    }
  }

  if (partial && Object.keys(result).length === 0) {
    throw new BudgetValidationError('Provide at least one field to update.');
  }

  return result;
}
