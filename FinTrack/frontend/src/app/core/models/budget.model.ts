
export type BudgetStatus = 'SAFE' | 'WARNING' | 'EXCEEDED';

export interface BudgetCategory {
  id: number;
  name: string;
  type: 'INCOME' | 'EXPENSE';
}

export interface Budget {
  id: number;
  amount: string | number;
  month: number;
  year: number;
  categoryId: number | null;
  category?: BudgetCategory | null;
  spent: string | number;
  remaining: string | number;
  percentage: number;
  status: BudgetStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface BudgetPayload {
  amount: string;
  month: number;
  year: number;
  categoryId: number | null;
}

export interface Category {
  id: number;
  name: string;
  type: 'INCOME' | 'EXPENSE';
  userId?: number | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
