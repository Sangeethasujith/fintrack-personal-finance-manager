
import { Component } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { RegisterRequest } from '../../../core/models/auth.model';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {

  hidePassword = true;
  hideConfirmPassword = true;
  registerForm;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

   constructor(private fb: FormBuilder, private authService: AuthService, private router : Router) {
  this.registerForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required]
  }, {
    validators: this.passwordMatchValidator
  });
   }

  
  passwordMatchValidator(
    formGroup: AbstractControl
  ): ValidationErrors | null {

    const password = formGroup.get('password')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;

    if (!confirmPassword) {
      return null;
    }

    return password === confirmPassword
      ? null
      : { passwordMatch: true };
  }


onSubmit(): void {
  this.errorMessage = '';
  this.successMessage = '';

  if (this.registerForm.invalid) {
    this.registerForm.markAllAsTouched();
    return;
  }

  this.isLoading = true;

  const formValue = this.registerForm.getRawValue();

  const payload: RegisterRequest = {
    name: `${formValue.firstName} ${formValue.lastName}`.trim(),
    email: formValue.email!.trim().toLowerCase(),
    password: formValue.password!
  };

  this.authService.register(payload).subscribe({
    next: (response) => {
      if (!response.success || !response.data?.token) {
        this.errorMessage = response.message || 'Registration failed.';
        this.isLoading = false;
        return;
      }

      // Save JWT and user details
      this.authService.saveSession(response.data.token, response.data.user);

      // Registration automatically logs the user in
      this.router.navigate(['/dashboard']);
    },

    error: (error) => {
      this.errorMessage =
        error.error?.message || 'Unable to register. Please try again.';

      this.isLoading = false;
    }
  });
}

}
