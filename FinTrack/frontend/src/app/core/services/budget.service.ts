
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  ApiResponse,
  Budget,
  BudgetPayload,
  Category
} from '../models/budget.model';

@Injectable({
  providedIn: 'root'
})
export class BudgetService {
  private readonly apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  getBudgets(month: number, year: number): Observable<ApiResponse<Budget[]>> {
    return this.http.get<ApiResponse<Budget[]>>(
      `${this.apiUrl}/budgets`,
      { params: { month, year } }
    );
  }

  getBudgetById(id: number): Observable<ApiResponse<Budget>> {
    return this.http.get<ApiResponse<Budget>>(
      `${this.apiUrl}/budgets/${id}`
    );
  }

  createBudget(payload: BudgetPayload): Observable<ApiResponse<Budget>> {
    return this.http.post<ApiResponse<Budget>>(
      `${this.apiUrl}/budgets`,
      payload
    );
  }

  updateBudget(
    id: number,
    payload: Partial<BudgetPayload>
  ): Observable<ApiResponse<Budget>> {
    return this.http.put<ApiResponse<Budget>>(
      `${this.apiUrl}/budgets/${id}`,
      payload
    );
  }

  deleteBudget(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(
      `${this.apiUrl}/budgets/${id}`
    );
  }

  getCategories(): Observable<ApiResponse<Category[]>> {
    return this.http.get<ApiResponse<Category[]>>(
      `${this.apiUrl}/categories`
    );
  }
}
