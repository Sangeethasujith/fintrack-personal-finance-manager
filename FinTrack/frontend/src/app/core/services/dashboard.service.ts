
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { forkJoin, Observable } from 'rxjs';

import {
  ApiResponse,
  DashboardSummary,
  MonthlyTrend,
  ExpenseCategory,
  RecentTransaction,
  BudgetOverview
} from '../models/dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private readonly apiUrl = 'http://localhost:3000/api/dashboard';

  constructor(private http: HttpClient) {}

  getSummary(month: number, year: number):
    Observable<ApiResponse<DashboardSummary>> {

    const params = new HttpParams()
      .set('month', month)
      .set('year', year);

    return this.http.get<ApiResponse<DashboardSummary>>(
      `${this.apiUrl}/summary`, { params }
    );
  }

  getTrends(months = 6):
    Observable<ApiResponse<MonthlyTrend[]>> {

    return this.http.get<ApiResponse<MonthlyTrend[]>>(
      `${this.apiUrl}/trends`,
      { params: { months } }
    );
  }

  getExpensesByCategory(month: number, year: number):
    Observable<ApiResponse<ExpenseCategory[]>> {

    const params = new HttpParams()
      .set('month', month)
      .set('year', year);

    return this.http.get<ApiResponse<ExpenseCategory[]>>(
      `${this.apiUrl}/expenses-by-category`, { params }
    );
  }

  getRecentTransactions(limit = 5):
    Observable<ApiResponse<RecentTransaction[]>> {

    return this.http.get<ApiResponse<RecentTransaction[]>>(
      `${this.apiUrl}/recent-transactions`,
      { params: { limit } }
    );
  }

  getBudgetOverview(month: number, year: number):
    Observable<ApiResponse<BudgetOverview>> {

    const params = new HttpParams()
      .set('month', month)
      .set('year', year);

    return this.http.get<ApiResponse<BudgetOverview>>(
      `${this.apiUrl}/budget-overview`, { params }
    );
  }

  getDashboardData(month: number, year: number) {
    return forkJoin({
      summary: this.getSummary(month, year),
      trends: this.getTrends(6),
      categories: this.getExpensesByCategory(month, year),
      transactions: this.getRecentTransactions(5),
      budget: this.getBudgetOverview(month, year)
    });
  }

  exportTransactions(startDate?: string, endDate?: string) {
  let params = new HttpParams();

  if (startDate) {
    params = params.set('startDate', startDate);
  }

  if (endDate) {
    params = params.set('endDate', endDate);
  }

  return this.http.get(
    'http://localhost:3000/api/transactions/export',
    {
      params,
      responseType: 'blob',
      observe: 'response'
    }
  );
}
}