
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  ApiResponse,
  Category,
  Transaction,
  TransactionPayload
} from '../models/transaction.model';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  // Change the port if your backend uses a different port.
  private readonly apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  getTransactions(): Observable<ApiResponse<Transaction[]>> {
    return this.http.get<ApiResponse<Transaction[]>>(
      `${this.apiUrl}/transactions`
    );
  }

  getCategories(): Observable<ApiResponse<Category[]>> {
    return this.http.get<ApiResponse<Category[]>>(
      `${this.apiUrl}/categories`
    );
  }

  createTransaction(
    transaction: TransactionPayload
  ): Observable<ApiResponse<Transaction>> {
    return this.http.post<ApiResponse<Transaction>>(
      `${this.apiUrl}/transactions`,
      transaction
    );
  }

  updateTransaction(
    id: number,
    transaction: Partial<TransactionPayload>
  ): Observable<ApiResponse<Transaction>> {
    return this.http.put<ApiResponse<Transaction>>(
      `${this.apiUrl}/transactions/${id}`,
      transaction
    );
  }

  deleteTransaction(
    id: number
  ): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.apiUrl}/transactions/${id}`
    );
  }
}
