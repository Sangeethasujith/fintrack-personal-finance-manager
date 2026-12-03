import { Component, OnInit } from '@angular/core';
import { Category, CategoryPayload, CategoryType } from '../../core/models/category.model';
import { CategoryService } from '../../core/services/category.service';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-categories',
  standalone: false,
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.scss'
})
export class CategoriesComponent implements OnInit {

  categories: Category[] = [];

  loading = false;
  saving = false;

  showForm = false;
  editingCategoryId: number | null = null;
  confirmDeleteId: number | null = null;

  errorMessage = '';
  successMessage = '';

  categoryForm: ReturnType<FormBuilder['group']>;
  
   constructor(
    private fb: FormBuilder,
    private categoryService: CategoryService
  ) {
    this.categoryForm = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(50)]],
    type: ['EXPENSE' as CategoryType, Validators.required]
  });
  }

   

  ngOnInit(): void {
    this.loadCategories();
  }

  get incomeCategories(): Category[] {
    return this.categories.filter(c => c.type === 'INCOME');
  }

  get expenseCategories(): Category[] {
    return this.categories.filter(c => c.type === 'EXPENSE');
  }

  get customCount(): number {
    return this.categories.filter(c => c.userId !== null).length;
  }

  get isEditing(): boolean {
    return this.editingCategoryId !== null;
  }

  isDefault(category: Category): boolean {
    return category.userId === null;
  }

  loadCategories(): void {
    this.loading = true;
    this.errorMessage = '';

    this.categoryService.getCategories().subscribe({
      next: response => {
        this.categories = response.data;
        this.loading = false;
      },
      error: error => {
        this.loading = false;
        this.showError(error);
      }
    });
  }

  openAddForm(type: CategoryType = 'EXPENSE'): void {
    this.editingCategoryId = null;
    this.confirmDeleteId = null;
    this.successMessage = '';
    this.errorMessage = '';

    this.categoryForm.reset({
      name: '',
      type
    });

    this.categoryForm.get('type')?.enable();
    this.showForm = true;
  }

  editCategory(category: Category): void {
    if (this.isDefault(category)) {
      return;
    }

    this.editingCategoryId = category.id;
    this.confirmDeleteId = null;
    this.successMessage = '';
    this.errorMessage = '';

    this.categoryForm.patchValue({
      name: category.name,
      type: category.type
    });

    // Category type cannot be changed during editing.
    this.categoryForm.get('type')?.disable();

    this.showForm = true;
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingCategoryId = null;
    this.categoryForm.reset({
      name: '',
      type: 'EXPENSE'
    });
    this.categoryForm.get('type')?.enable();
  }

  saveCategory(): void {
    if (this.categoryForm.invalid || this.saving) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    const name = this.categoryForm.get('name')?.value?.trim();

    if (!name) {
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.isEditing && this.editingCategoryId !== null) {
      this.categoryService.updateCategory(
        this.editingCategoryId,
        { name }
      ).subscribe({
        next: response => {
          this.saving = false;
          this.successMessage = response.message;
          this.cancelForm();
          this.loadCategories();
        },
        error: error => {
          this.saving = false;
          this.showError(error);
        }
      });

      return;
    }

    const payload: CategoryPayload = {
      name,
      type: this.categoryForm.getRawValue().type as CategoryType
    };

    this.categoryService.createCategory(payload).subscribe({
      next: response => {
        this.saving = false;
        this.successMessage = response.message;
        this.cancelForm();
        this.loadCategories();
      },
      error: error => {
        this.saving = false;
        this.showError(error);
      }
    });
  }

  askDelete(category: Category): void {
    if (this.isDefault(category)) {
      return;
    }

    this.confirmDeleteId = category.id;
    this.errorMessage = '';
    this.successMessage = '';
  }

  cancelDelete(): void {
    this.confirmDeleteId = null;
  }

  deleteCategory(category: Category): void {
    if (this.isDefault(category) || this.confirmDeleteId !== category.id) {
      return;
    }

    this.categoryService.deleteCategory(category.id).subscribe({
      next: response => {
        this.confirmDeleteId = null;
        this.successMessage = response.message;
        this.loadCategories();
      },
      error: error => {
        this.confirmDeleteId = null;
        this.showError(error);
      }
    });
  }

  private showError(error: HttpErrorResponse): void {
    this.errorMessage =
      error.error?.message || 'Something went wrong. Please try again.';
  }
}