
export type TransactionType = 'INCOME' | 'EXPENSE';

export interface Category {
  id: number;
  name: string;
  type: TransactionType;
  userId?: number | null;
}

export interface Transaction {
  id: number;
  userId: number;
  categoryId: number;
  amount: string | number;
  type: TransactionType;
  description: string;
  transactionDate: string;
  paymentMethod?: string | null;
  category?: Category;
  createdAt?: string;
  updatedAt?: string;
}

export interface TransactionPayload {
  amount: string;
  type: TransactionType;
  description: string;
  categoryId: number;
  transactionDate: string;
  paymentMethod?: string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
