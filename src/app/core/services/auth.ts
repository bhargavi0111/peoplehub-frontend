
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'Employee';
  employeeId: number | null;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);

  currentUser = signal<User | null>(null);

  // Login
  login(email: string, password: string): Observable<LoginResponse> {

    return this.http.post<LoginResponse>(
      `${environment.apiUrl}/auth/login`,
      { email, password }
    ).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
        this.currentUser.set(response.user);
      })
    );
  }

  // Validate existing token and restore user
  validateSession(): Observable<boolean> {

    const token = localStorage.getItem('token');

    if (!token) {
      return of(false);
    }

    return this.http.get<any>(
      `${environment.apiUrl}/auth/me`
    ).pipe(
    map(response => {
  this.currentUser.set({
    id: response.user.id,
     name: response.user.name,
    email: response.user.email,
    role: response.user.role,
    employeeId: response.user.employeeId
  });

  return true;
}),
      catchError(() => {
        this.logout();
        return of(false);
      })
    );
  }

  // Logout
  logout(): void {
    localStorage.removeItem('token');
    this.currentUser.set(null);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }
}
