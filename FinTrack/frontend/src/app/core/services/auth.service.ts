
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../../environments/environment';
import {
  LoginRequest,
  LoginResponse,
  AuthUser,
  RegisterRequest
} from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly authUrl = `${environment.apiUrl}/auth`;
  private readonly tokenKey = 'fintrack_token';
  private readonly userKey = 'fintrack_user';

  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: Object) {}

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.authUrl}/login`,
      payload
    );
  }

 saveSession(token: string, user: any): void {
  if (!this.isBrowser()) {
    return;
  }

  sessionStorage.setItem('fintrack_token', token);
  sessionStorage.setItem('fintrack_user', JSON.stringify(user));
}

 private isBrowser(): boolean {
  return isPlatformBrowser(this.platformId);
}

getToken(): string | null {
  if (!isPlatformBrowser(this.platformId)) {
    return null;
  }

  return sessionStorage.getItem('fintrack_token');
}

getUser(): any {
  if (!this.isBrowser()) {
    return null;
  }

  const user = sessionStorage.getItem('fintrack_user');
  return user ? JSON.parse(user) : null;
}

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
logout(): void {
  if (!this.isBrowser()) {
    return;
  }

  sessionStorage.removeItem('fintrack_token');
  sessionStorage.removeItem('fintrack_user');
}
  register(payload: RegisterRequest): Observable<LoginResponse> {
  return this.http.post<LoginResponse>(
    `${this.authUrl}/register`,
    payload
  );
}
}
