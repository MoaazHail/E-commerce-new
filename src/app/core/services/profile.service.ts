import { HttpClient } from '@angular/common/http';
import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { finalize, map, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { AddressInput, PasswordForm, ProfileForm, SavedAddress, User } from '../../lib/types/user';
import { AuthService } from './auth.service';

type UserResponse = { data: { user: User }; token?: string; message?: string };
type AddressesResponse = { data: { addresses: SavedAddress[] } };

/** Everything about the logged-in user's own account: profile, password, email, address book. */
@Injectable({ providedIn: 'root' })
export class ProfileService {
  private _http = inject(HttpClient);
  private _auth = inject(AuthService);
  private readonly _api = `${environment.apiUrl}/users/me`;

  private readonly _addresses = signal<SavedAddress[]>([]);
  readonly addresses = this._addresses.asReadonly();
  readonly defaultAddress = computed(() => this._addresses().find((a) => a.isDefault) ?? this._addresses()[0] ?? null);
  readonly addressesLoaded = signal(false);
  readonly isLoadingAddresses = signal(false);

  private readonly _userId = computed(() => this._auth.currentUser()?._id ?? null);

  constructor() {
    // Drop cached data when the user logs out or another user logs in
    effect(() => {
      this._userId();
      untracked(() => this.reset());
    });
  }

  // ---------- Profile ----------
  getMe(): Observable<User> {
    return this._http.get<UserResponse>(this._api).pipe(
      map(({ data }) => data.user),
      tap((user) => {
        this._auth.updateSession(user);
        this.setAddresses(user.addresses ?? []);
      }),
    );
  }

  updateMe(form: ProfileForm): Observable<User> {
    return this._http.patch<UserResponse>(this._api, form).pipe(
      map(({ data }) => data.user),
      tap((user) => this._auth.updateSession(user)),
    );
  }

  // ---------- Password ----------
  changePassword(form: PasswordForm): Observable<User> {
    return this._http.patch<UserResponse>(`${this._api}/password`, form).pipe(
      tap(({ data, token }) => this._auth.updateSession(data.user, token)), // old token is now invalid
      map(({ data }) => data.user),
    );
  }

  // ---------- Email (OTP) ----------
  requestEmailChange(newEmail: string, password: string): Observable<{ newEmail: string; expiresAt: string }> {
    return this._http
      .post<{ data: { newEmail: string; expiresAt: string } }>(`${this._api}/email/request`, { newEmail, password })
      .pipe(map(({ data }) => data));
  }

  verifyEmailChange(code: string): Observable<User> {
    return this._http.post<UserResponse>(`${this._api}/email/verify`, { code }).pipe(
      map(({ data }) => data.user),
      tap((user) => this._auth.updateSession(user)),
    );
  }

  cancelEmailChange(): Observable<unknown> {
    return this._http.delete(`${this._api}/email/request`);
  }

  // ---------- Address book ----------
  /** Loads the address book once (call with force=true to refresh). */
  loadAddresses(force = false) {
    if (!this._auth.isAuthenticated() || (this.addressesLoaded() && !force)) return;
    this.isLoadingAddresses.set(true);
    this._http
      .get<AddressesResponse>(`${this._api}/addresses`)
      .pipe(finalize(() => this.isLoadingAddresses.set(false)))
      .subscribe({ next: ({ data }) => this.setAddresses(data.addresses), error: () => {} });
  }

  addAddress(address: AddressInput): Observable<SavedAddress[]> {
    return this.addressRequest(this._http.post<AddressesResponse>(`${this._api}/addresses`, address));
  }

  updateAddress(id: string, address: AddressInput): Observable<SavedAddress[]> {
    return this.addressRequest(this._http.patch<AddressesResponse>(`${this._api}/addresses/${id}`, address));
  }

  setDefaultAddress(id: string): Observable<SavedAddress[]> {
    return this.addressRequest(this._http.patch<AddressesResponse>(`${this._api}/addresses/${id}/default`, {}));
  }

  deleteAddress(id: string): Observable<SavedAddress[]> {
    return this.addressRequest(this._http.delete<AddressesResponse>(`${this._api}/addresses/${id}`));
  }

  /** Forget cached data (logout). */
  reset() {
    this._addresses.set([]);
    this.addressesLoaded.set(false);
  }

  private addressRequest(request: Observable<AddressesResponse>): Observable<SavedAddress[]> {
    return request.pipe(
      map(({ data }) => data.addresses),
      tap((addresses) => this.setAddresses(addresses)),
    );
  }

  private setAddresses(addresses: SavedAddress[]) {
    this._addresses.set(addresses);
    this.addressesLoaded.set(true);
  }
}
