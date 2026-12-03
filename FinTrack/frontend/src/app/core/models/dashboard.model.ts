
export interface DashboardSummary {
  month: number;
  year: number;
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  savingsRate: number;
}

export interface MonthlyTrend {
  month: string;
  income: number;
  expenses: number;
  netBalance: number;
}

export interface ExpenseCategory {
  categoryId: number;
  categoryName: string;
  amount: number;
  percentage: number;
}

export interface RecentTransaction {
  id: number;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  description?: string | null;
  transactionDate: string;
  paymentMethod?: string | null;
  category: {
    id: number;
    name: string;
  };
}

export interface BudgetOverviewItem {
  id: number;
  amount: number;
  categoryId: number | null;
  categoryName: string;
  spent: number;
  remaining: number;
  percentage: number;
  status: 'SAFE' | 'WARNING' | 'EXCEEDED';
}

export interface BudgetOverview {
  month: number;
  year: number;
  totalBudget: number;
  totalSpent: number;
  totalRemaining: number;
  budgets: BudgetOverviewItem[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
