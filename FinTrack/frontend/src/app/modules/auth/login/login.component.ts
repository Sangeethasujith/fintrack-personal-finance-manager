
import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {

  loginForm;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit(): void {
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const payload = {
      email: this.loginForm.value.email!.trim().toLowerCase(),
      password: this.loginForm.value.password!
    };

    this.authService.login(payload).subscribe({
      next: (response) => {
        if (!response.success || !response.data?.token) {
          this.errorMessage = response.message || 'Login failed.';
          this.isLoading = false;
          return;
        }

        // Save JWT and user details
        this.authService.saveSession(response.data.token, response.data.user);

        // Navigate to dashboard
        this.router.navigate(['/dashboard']);
      },

      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to login. Please try again.';

        this.isLoading = false;
      }
    });
  }
}
