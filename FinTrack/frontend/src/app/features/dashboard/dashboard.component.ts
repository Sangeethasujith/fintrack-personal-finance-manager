import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { BudgetOverview, DashboardSummary, ExpenseCategory, MonthlyTrend, RecentTransaction } from '../../core/models/dashboard.model';
import { DashboardService } from '../../core/services/dashboard.service';

interface DashboardCard {
  title: string;
  value: string;
  icon: string;
  description: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'  
})
export class DashboardComponent implements OnInit {

  summary: DashboardSummary | null = null;
  trends: MonthlyTrend[] = [];
  categories: ExpenseCategory[] = [];
  transactions: RecentTransaction[] = [];
  budget: BudgetOverview | null = null;

  loading = false;
  errorMessage = '';

  selectedMonth = new Date().getMonth() + 1;
  selectedYear = new Date().getFullYear();

  startDate = '';
  endDate = '';

  isExporting = false;
  exportError = '';
  months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  years = Array.from(
    { length: 7 },
    (_, index) => new Date().getFullYear() - index
  );

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';

    this.dashboardService.getDashboardData(
      this.selectedMonth,
      this.selectedYear
    ).subscribe({
      next: result => {
        this.summary = result.summary.data;
        this.trends = result.trends.data;
        this.categories = result.categories.data;
        this.transactions = result.transactions.data;
        this.budget = result.budget.data;
        this.loading = false;
      },
      error: error => {
        console.error('Dashboard loading error:', error);
        this.errorMessage =
          error.error?.message ||
          'Unable to load dashboard. Please try again.';
        this.loading = false;
      }
    });
  }

  onMonthChange(): void {
    this.loadDashboard();
  }

  get selectedMonthLabel(): string {
    return this.months.find(
      month => month.value === this.selectedMonth
    )?.label ?? '';
  }

  get maxTrendValue(): number {
    return Math.max(
      1,
      ...this.trends.flatMap(item => [item.income, item.expenses])
    );
  }

  getBarHeight(value: number): number {
    return Math.max(0, (value / this.maxTrendValue) * 100);
  }

  getCategoryWidth(percentage: number): number {
    return Math.min(100, Math.max(0, percentage));
  }

  getBudgetWidth(percentage: number): number {
    return Math.min(100, Math.max(0, percentage));
  }

  getBudgetStatusLabel(status: string): string {
    switch (status) {
      case 'EXCEEDED': return 'Exceeded';
      case 'WARNING': return 'Near limit';
      default: return 'On track';
    }
  }

  formatTrendMonth(value: string): string {
    const [year, month] = value.split('-').map(Number);

    return new Date(year, month - 1, 1)
      .toLocaleDateString('en-IN', { month: 'short' });
  }

  trackByTransactionId(
    index: number,
    transaction: RecentTransaction
  ): number {
    return transaction.id;
  }

  trackByBudgetId(
    index: number,
    budget: { id: number }
  ): number {
    return budget.id;
  }

  exportCSV(): void {
  this.exportError = '';

  if (this.startDate && this.endDate &&
      this.startDate > this.endDate) {
    this.exportError = 'Start date cannot be after end date.';
    return;
  }

  this.isExporting = true;

  this.dashboardService.exportTransactions(
    this.startDate || undefined,
    this.endDate || undefined
  ).subscribe({
    next: (response) => {
      const blob = response.body;

      if (!blob) {
        this.exportError = 'No CSV data received.';
        this.isExporting = false;
        return;
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = 'fintrack-transactions.csv';

      link.click();

      window.URL.revokeObjectURL(url);
      this.isExporting = false;
    },
    error: (error) => {
      console.error('CSV export failed:', error);
      this.exportError = 'Unable to export transactions. Please try again.';
      this.isExporting = false;
    }
  });
}
}