import { HttpClient } from '@angular/common/http';
import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { finalize } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { Product } from '../../lib/types/product';
import { AuthService } from './auth.service';
import { CallbackService } from './callback.service';
import { NotifyService } from './notify.service';

/** Wishlist state shared by the product cards, the details page and the wishlist page. */
@Injectable({
  providedIn: 'root',
})
export class WishlistService {
  private _http = inject(HttpClient);
  private _authService = inject(AuthService);
  private _callback = inject(CallbackService);
  private _notify = inject(NotifyService);
  private readonly _apiUrl = `${environment.apiUrl}/wishlist`;

  private readonly _products = signal<Product[]>([]);
  readonly products = this._products.asReadonly();
  readonly isLoading = signal(false);
  private readonly _ids = computed(() => new Set(this._products().map((p) => p._id)));

  constructor() {
    // Load the wishlist on login, clear it on logout
    effect(() => {
      const loggedIn = this._authService.isAuthenticated();
      untracked(() => (loggedIn ? this.load() : this._products.set([])));
    });
  }

  has(productId: string): boolean {
    return this._ids().has(productId);
  }

  load() {
    this.isLoading.set(true);
    this._http
      .get<any>(this._apiUrl)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (payload) => this._products.set(payload.data?.products ?? []),
        error: () => this._products.set([]),
      });
  }

  /** Adds / removes a product. Guests are asked to log in first. */
  toggle(product: Product) {
    if (!this._authService.isAuthenticated()) {
      this._notify.warning('wishlist.loginRequired');
      this._callback.navigate('auth/login');
      return;
    }

    const wasIn = this.has(product._id);
    this._http.post(this._apiUrl, { productId: product._id }).subscribe({
      next: () => {
        this._products.update((list) =>
          wasIn ? list.filter((p) => p._id !== product._id) : [...list, product],
        );
        this._notify.success(wasIn ? 'wishlist.removed' : 'wishlist.added');
      },
      error: (err) => this._notify.apiError(err),
    });
  }
}
