import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';
import { User } from '../../lib/types/user';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  // Injectable
  private _http = inject(HttpClient);
  private _router = inject(Router);

  // Signals
  private readonly _api: string = `${environment.apiUrl}/users`;
  token = signal<string | null>(localStorage.getItem('token'));
  isAuthenticated = computed(() => !!this.token());

  currentUser = signal<User | null>(this.readStoredUser());

  // Authorization
  isAdmin = computed(() => this.currentUser()?.role === 'admin');

  // Register
  register(user: RegisterForm): Observable<any> {
    return this._http.post(`${this._api}/signup`, user);
  }

  // Login
  login(user: LoginForm): Observable<any> {
    return this._http.post(`${this._api}/login`, user);
  }

  handleLoginSuccess(token: string, userData: User, callback?: string | null) {
    // 1. Update storage + signals
    this.updateSession(userData, token);

    // 3. Go back to the page the user came from (never back to an auth page)
    const target = callback && callback.startsWith('/') && !callback.startsWith('/auth') ? callback : '/';
    this._router.navigateByUrl(target);
  }

  /** Keeps the stored user (and token, after a password change) in sync with the server. */
  updateSession(userData: User, token?: string) {
    const { password, ...safeUser } = userData;
    localStorage.setItem('user_data', JSON.stringify(safeUser));
    this.currentUser.set(safeUser as User);
    if (token) {
      localStorage.setItem('token', token);
      this.token.set(token);
    }
  }

  // Logout
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user_data');

    this.token.set(null);
    this.currentUser.set(null);

    this._router.navigate(['/auth/login']);
  }

  private readStoredUser(): User | null {
    try {
      const saved = localStorage.getItem('user_data');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }
}
