import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { catchError, finalize, of, Subject, switchMap } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { CallbackService } from '../../../core/services/callback.service';
import { ProductService } from '../../../core/services/poduct.service';
import { SettingsService } from '../../../core/services/settings.service';
import { Product } from '../../../lib/types/product';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  private _router = inject(Router);
  private _productService = inject(ProductService);
  protected authService = inject(AuthService);
  protected cartService = inject(CartService);
  protected settings = inject(SettingsService);
  public callbackService = inject(CallbackService);

  // Search state
  searchTerm = signal('');
  searchResults = signal<Product[]>([]);
  isSearching = signal(false);
  isDropdownOpen = signal(false);

  private _search$ = new Subject<string>();

  constructor() {
    // switchMap cancels the previous request, so results never arrive out of order
    this._search$
      .pipe(
        switchMap((term) => {
          if (!term) return of(null);
          this.isSearching.set(true);
          return this._productService.searchProduct({ keyword: term, limit: 8 }).pipe(
            catchError(() => of(null)),
            finalize(() => this.isSearching.set(false)),
          );
        }),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((payload) => this.searchResults.set(payload?.data?.products ?? []));
  }

  onSearch(term: string) {
    this.searchTerm.set(term);
    this.isDropdownOpen.set(!!term);
    if (!term) this.searchResults.set([]);
    this._search$.next(term);
  }

  /** Enter key: open the first result */
  openFirstResult() {
    const first = this.searchResults()[0];
    if (first) this.productDetails(first._id);
  }

  productDetails(id: string) {
    this.isDropdownOpen.set(false);
    this._router.navigate(['/products', id]);
  }
}
