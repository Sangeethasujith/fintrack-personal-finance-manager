
import * as categoryRepository from './category.repository.js';

type CategoryType = 'INCOME' | 'EXPENSE';

class CategoryError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = 'CategoryError';
  }
}

const validateCategory = (name: unknown, type?: unknown) => {
  if (typeof name !== 'string' || !name.trim()) {
    throw new CategoryError('Category name is required.', 400);
  }

  const trimmedName = name.trim();

  if (trimmedName.length > 50) {
    throw new CategoryError('Category name cannot exceed 50 characters.', 400);
  }

  if (type !== undefined && type !== 'INCOME' && type !== 'EXPENSE') {
    throw new CategoryError('Category type must be INCOME or EXPENSE.', 400);
  }

  return trimmedName;
};

const validateId = (id: number) => {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new CategoryError('Invalid category ID.', 400);
  }
};

export const getAll = async (userId: number) => {
  return categoryRepository.findAll(userId);
};

export const create = async (
  userId: number,
  name: unknown,
  type: unknown
) => {
  const validName = validateCategory(name, type);

  const duplicate = await categoryRepository.findDuplicate(
    validName,
    type as CategoryType,
    userId
  );

  if (duplicate) {
    throw new CategoryError(
      'A category with this name and type already exists.',
      409
    );
  }

  return categoryRepository.create(
    validName,
    type as CategoryType,
    userId
  );
};

export const update = async (
  id: number,
  userId: number,
  name: unknown
) => {
  validateId(id);
  const validName = validateCategory(name);

  const existing = await categoryRepository.findOwnedById(id, userId);

  if (!existing) {
    throw new CategoryError(
      'Category not found or you cannot modify it.',
      404
    );
  }

  const duplicate = await categoryRepository.findDuplicate(
    validName,
    existing.type,
    userId,
    id
  );

  if (duplicate) {
    throw new CategoryError(
      'A category with this name and type already exists.',
      409
    );
  }

  await categoryRepository.update(id, userId, validName);

  return categoryRepository.findOwnedById(id, userId);
};

export const remove = async (id: number, userId: number) => {
  validateId(id);

  const existing = await categoryRepository.findOwnedById(id, userId);

  if (!existing) {
    throw new CategoryError(
      'Category not found or you cannot delete it.',
      404
    );
  }

  const dependencies = await categoryRepository.getDependencies(id);

  if (dependencies.transactionCount > 0 || dependencies.budgetCount > 0) {
    throw new CategoryError(
      'This category is being used by transactions or budgets and cannot be deleted.',
      409
    );
  }

  await categoryRepository.deleteById(id, userId);

  return true;
};

export { CategoryError };
