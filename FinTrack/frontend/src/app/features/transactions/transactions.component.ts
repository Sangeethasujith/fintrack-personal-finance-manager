import { Component, OnInit } from '@angular/core';
import { Category, Transaction, TransactionType, TransactionPayload } from '../../core/models/transaction.model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TransactionService } from '../../core/services/transaction.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-transactions',
  standalone: false,
  templateUrl: './transactions.component.html',
  styleUrl: './transactions.component.scss'
})
export class TransactionsComponent implements OnInit {

  transactions: Transaction[] = [];
  categories: Category[] = [];

  transactionForm!: FormGroup;

  isFormVisible = false;
  isEditing = false;
  editingId: number | null = null;

  isLoading = false;
  isSaving = false;

  selectedFilter: 'ALL' | TransactionType = 'ALL';

  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private transactionService: TransactionService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadTransactions();
    this.loadCategories();
  }

  initializeForm(): void {
    this.transactionForm = this.fb.group({
      amount: [
        '',
        [
          Validators.required,
          Validators.pattern(/^\d+(\.\d{1,2})?$/),
          Validators.min(0.01)
        ]
      ],
      type: ['EXPENSE', Validators.required],
      description: ['', [Validators.required, Validators.maxLength(250)]],
      categoryId: ['', Validators.required],
      transactionDate: [
        this.getTodayDate(),
        Validators.required
      ],
      paymentMethod: ['', Validators.maxLength(50)]
    });
  }

  getTodayDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  loadTransactions(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.transactionService.getTransactions()
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: response => {
          this.transactions = response.data || [];
        },
        error: error => {
          this.errorMessage =
            error.error?.message || 'Unable to load transactions.';
        }
      });
  }

  loadCategories(): void {
    this.transactionService.getCategories().subscribe({
      next: response => {
        this.categories = response.data || [];
      },
      error: error => {
        this.errorMessage =
          error.error?.message || 'Unable to load categories.';
      }
    });
  }

  get filteredCategories(): Category[] {
    const type = this.transactionForm?.get('type')?.value;

    return this.categories.filter(category => category.type === type);
  }

  get filteredTransactions(): Transaction[] {
    if (this.selectedFilter === 'ALL') {
      return this.transactions;
    }

    return this.transactions.filter(
      transaction => transaction.type === this.selectedFilter
    );
  }

  setFilter(filter: 'ALL' | TransactionType): void {
    this.selectedFilter = filter;
  }

  openAddForm(): void {
    this.isEditing = false;
    this.editingId = null;
    this.transactionForm.reset({
      amount: '',
      type: 'EXPENSE',
      description: '',
      categoryId: '',
      transactionDate: this.getTodayDate(),
      paymentMethod: ''
    });

    this.errorMessage = '';
    this.successMessage = '';
    this.isFormVisible = true;
  }

  editTransaction(transaction: Transaction): void {
    this.isEditing = true;
    this.editingId = transaction.id;

    this.transactionForm.patchValue({
      amount: String(transaction.amount),
      type: transaction.type,
      description: transaction.description,
      categoryId: transaction.categoryId,
      transactionDate: transaction.transactionDate.substring(0, 10),
      paymentMethod: transaction.paymentMethod || ''
    });

    this.errorMessage = '';
    this.successMessage = '';
    this.isFormVisible = true;
  }

  closeForm(): void {
    this.isFormVisible = false;
    this.isEditing = false;
    this.editingId = null;
    this.transactionForm.reset();
  }

  saveTransaction(): void {
    if (this.transactionForm.invalid) {
      this.transactionForm.markAllAsTouched();
      return;
    }

    const formValue = this.transactionForm.value;

    const payload: TransactionPayload = {
      amount: String(formValue.amount).trim(),
      type: formValue.type,
      description: formValue.description.trim(),
      categoryId: Number(formValue.categoryId),
      transactionDate: formValue.transactionDate,
      paymentMethod: formValue.paymentMethod?.trim() || null
    };

    this.isSaving = true;
    this.errorMessage = '';

    const request = this.isEditing && this.editingId !== null
      ? this.transactionService.updateTransaction(
          this.editingId,
          payload
        )
      : this.transactionService.createTransaction(payload);

    request
      .pipe(finalize(() => this.isSaving = false))
      .subscribe({
        next: response => {
          this.successMessage = response.message;
          this.closeForm();
          this.loadTransactions();
        },
        error: error => {
          this.errorMessage =
            error.error?.message || 'Unable to save transaction.';
        }
      });
  }

  deleteTransaction(transaction: Transaction): void {
    const confirmed = window.confirm(
      `Delete "${transaction.description}"? This action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';

    this.transactionService.deleteTransaction(transaction.id)
      .subscribe({
        next: response => {
          this.successMessage = response.message;
          this.transactions = this.transactions.filter(
            item => item.id !== transaction.id
          );
        },
        error: error => {
          this.errorMessage =
            error.error?.message || 'Unable to delete transaction.';
        }
      });
  }

  getCategoryName(transaction: Transaction): string {
    return transaction.category?.name ||
      this.categories.find(c => c.id === transaction.categoryId)?.name ||
      'Unknown category';
  }

  get totalIncome(): number {
    return this.transactions
      .filter(t => t.type === 'INCOME')
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }

  get totalExpenses(): number {
    return this.transactions
      .filter(t => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }

  get netAmount(): number {
    return this.totalIncome - this.totalExpenses;
  }

  trackByTransactionId(
    index: number,
    transaction: Transaction
  ): number {
    return transaction.id;
  }

  onTypeChange(): void {
  this.transactionForm.get('categoryId')?.setValue('');
}
}
