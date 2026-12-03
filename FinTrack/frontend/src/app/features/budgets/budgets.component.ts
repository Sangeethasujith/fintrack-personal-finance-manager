import { Component, OnInit } from '@angular/core';
import { Budget, BudgetPayload, Category } from '../../core/models/budget.model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BudgetService } from '../../core/services/budget.service';
import { forkJoin } from 'rxjs/internal/observable/forkJoin';

@Component({
  selector: 'app-budgets',
  standalone: false,
  templateUrl: './budgets.component.html',
  styleUrl: './budgets.component.scss'
})
export class BudgetsComponent implements OnInit {
  budgets: Budget[] = [];
  categories: Category[] = [];

  budgetForm!: FormGroup;

  selectedMonth = new Date().getMonth() + 1;
  selectedYear = new Date().getFullYear();

  editingBudgetId: number | null = null;
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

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
    (_, index) => new Date().getFullYear() - 3 + index
  );

  constructor(
    private fb: FormBuilder,
    private budgetService: BudgetService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadInitialData();
  }

  initializeForm(): void {
    this.budgetForm = this.fb.group({
      amount: [
        '',
        [
          Validators.required,
          Validators.min(0.01),
          Validators.pattern(/^\d{1,10}(\.\d{1,2})?$/)
        ]
      ],
      categoryId: ['']
    });
  }

  loadInitialData(): void {
    this.loading = true;
    this.errorMessage = '';

    forkJoin({
      budgets: this.budgetService.getBudgets(
        this.selectedMonth,
        this.selectedYear
      ),
      categories: this.budgetService.getCategories()
    }).subscribe({
      next: ({ budgets, categories }) => {
        this.budgets = budgets.data;
        this.categories = categories.data.filter(
          category => category.type === 'EXPENSE'
        );
        this.loading = false;
      },
      error: error => {
        this.errorMessage =
          error.error?.message || 'Unable to load budgets.';
        this.loading = false;
      }
    });
  }

  loadBudgets(): void {
    this.loading = true;
    this.errorMessage = '';

    this.budgetService
      .getBudgets(this.selectedMonth, this.selectedYear)
      .subscribe({
        next: response => {
          this.budgets = response.data;
          this.loading = false;
        },
        error: error => {
          this.errorMessage =
            error.error?.message || 'Unable to load budgets.';
          this.loading = false;
        }
      });
  }

  onPeriodChange(): void {
    this.cancelEdit();
    this.loadBudgets();
  }

  saveBudget(): void {
    if (this.budgetForm.invalid || this.saving) {
      this.budgetForm.markAllAsTouched();
      return;
    }

    const raw = this.budgetForm.value;

    const payload: BudgetPayload = {
      amount: String(raw.amount),
      month: this.selectedMonth,
      year: this.selectedYear,
      categoryId:
        raw.categoryId === '' || raw.categoryId === null
          ? null
          : Number(raw.categoryId)
    };

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request = this.editingBudgetId
      ? this.budgetService.updateBudget(this.editingBudgetId, payload)
      : this.budgetService.createBudget(payload);

    request.subscribe({
      next: response => {
        this.successMessage = response.message;
        this.saving = false;
        this.cancelEdit();
        this.loadBudgets();
      },
      error: error => {
        this.errorMessage =
          error.error?.message || 'Unable to save budget.';
        this.saving = false;
      }
    });
  }

  editBudget(budget: Budget): void {
    this.editingBudgetId = budget.id;

    this.budgetForm.patchValue({
      amount: budget.amount,
      categoryId: budget.categoryId ?? ''
    });

    this.errorMessage = '';
    this.successMessage = '';
  }

  cancelEdit(): void {
    this.editingBudgetId = null;
    this.budgetForm.reset({
      amount: '',
      categoryId: ''
    });
  }

  deleteBudget(budget: Budget): void {
    const name = budget.category?.name || 'Overall budget';

    if (!window.confirm(`Delete the ${name} budget?`)) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.budgetService.deleteBudget(budget.id).subscribe({
      next: response => {
        this.successMessage = response.message;
        this.loadBudgets();
      },
      error: error => {
        this.errorMessage =
          error.error?.message || 'Unable to delete budget.';
      }
    });
  }

  get overallBudget(): Budget | undefined {
    return this.budgets.find(budget => budget.categoryId === null);
  }

  get categoryBudgets(): Budget[] {
    return this.budgets.filter(budget => budget.categoryId !== null);
  }

  get totalBudget(): number {
  const overall = this.overallBudget;

  if (overall) {
    return Number(overall.amount);
  }

  return this.categoryBudgets.reduce(
    (total, budget) => total + Number(budget.amount),
    0
  );
}

  get totalSpent(): number {
    // Use the overall budget's spending if available.
    // Otherwise, sum category budgets to avoid double counting.
    const overall = this.overallBudget;

    if (overall) {
      return Number(overall.spent);
    }

    return this.categoryBudgets.reduce(
      (total, budget) => total + Number(budget.spent),
      0
    );
  }

  get totalRemaining(): number {
    return this.totalBudget - this.totalSpent;
  }

  get selectedMonthName(): string {
    return this.months.find(
      month => month.value === this.selectedMonth
    )?.label ?? '';
  }

  progressWidth(budget: Budget): number {
    return Math.min(Math.max(budget.percentage, 0), 100);
  }

  trackByBudgetId(index: number, budget: Budget): number {
    return budget.id;
  }
}
