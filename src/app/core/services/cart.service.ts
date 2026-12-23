import { HttpClient } from '@angular/common/http';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { catchError, forkJoin, map, Observable, of } from 'rxjs';
import { CartItem } from '../../lib/types/cart';
import { Product } from '../../lib/types/product';
import { environment } from '../../../environments/environment.development';
import { NotifyService } from './notify.service';

const STORAGE_KEY = 'my-cart';

/**
 * Single source of truth for the cart (guests and users).
 * The cart lives in localStorage and is synced to the server right before checkout,
 * so the badge, the cart page and every "add to cart" button always agree.
 */
@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly _apiUrl = `${environment.apiUrl}/cart`;
  private _http = inject(HttpClient);
  private _notify = inject(NotifyService);

  private readonly _items = signal<CartItem[]>(this.readStorage());

  readonly items = this._items.asReadonly();
  /** Number of different products in the cart (navbar badge). */
  readonly count = computed(() => this._items().length);
  readonly totalQuantity = computed(() => this._items().reduce((sum, i) => sum + i.quantity, 0));
  readonly subtotal = computed(
    () => Math.round(this._items().reduce((sum, i) => sum + i.product.price * i.quantity, 0) * 100) / 100,
  );
  readonly isEmpty = computed(() => this._items().length === 0);

  constructor() {
    // Persist every change
    effect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(this._items())));

    // Keep several open tabs in sync
    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_KEY) this._items.set(this.readStorage());
    });
  }

  quantityOf(productId: string): number {
    return this._items().find((i) => i.product._id === productId)?.quantity ?? 0;
  }

  /** Adds a product (or increases its quantity) without exceeding the stock. */
  add(product: Product, quantity = 1): boolean {
    const stock = product.stock ?? Infinity;
    if (stock <= 0) {
      this._notify.error('cart.outOfStock');
      return false;
    }

    const current = this.quantityOf(product._id);
    const next = Math.min(current + Math.max(quantity, 1), stock);

    if (next === current) {
      this._notify.warning('cart.maxStock', { stock });
      return false;
    }

    if (current === 0) {
      this._items.update((items) => [...items, { product, quantity: next }]);
      this._notify.success('cart.added');
    } else {
      this.setQuantity(product._id, next);
      this._notify.success('cart.quantityUpdated');
    }
    return true;
  }

  /** Sets an exact quantity, clamped between 1 and the stock. */
  setQuantity(productId: string, quantity: number) {
    this._items.update((items) =>
      items.map((item) => {
        if (item.product._id !== productId) return item;
        const max = item.product.stock ?? Infinity;
        return { ...item, quantity: Math.min(Math.max(quantity, 1), max) };
      }),
    );
  }

  remove(productId: string) {
    this._items.update((items) => items.filter((i) => i.product._id !== productId));
  }

  clear() {
    this._items.set([]);
  }

  /**
   * Re-reads every cart product from the API so prices / stock are current
   * (e.g. after the admin converted all prices to another currency). Deleted products are dropped.
   */
  refreshProducts() {
    const items = this._items();
    if (!items.length) return;

    forkJoin(
      items.map((item) =>
        this._http.get<{ data: Product }>(`${environment.apiUrl}/products/${item.product._id}`).pipe(
          map(({ data }) => data),
          catchError((err) => of(err?.status === 404 || err?.status === 400 ? null : item.product)),
        ),
      ),
    ).subscribe((products) => {
      // id -> fresh product (null = deleted); results are in the same order as the requests
      const freshById = new Map(items.map((item, i) => [item.product._id, products[i]]));
      this._items.update((current) =>
        current
          .map((item) => {
            if (!freshById.has(item.product._id)) return item; // added meanwhile
            const fresh = freshById.get(item.product._id);
            if (!fresh) return null; // product was deleted
            return { product: fresh, quantity: Math.min(item.quantity, Math.max(fresh.stock, 1)) };
          })
          .filter((item): item is CartItem => !!item),
      );
    });
  }

  /** Replaces the server cart with the local one (needs a logged-in user). */
  syncToServer(): Observable<any> {
    const items = this._items().map((i) => ({ productId: i.product._id, quantity: i.quantity }));
    return this._http.put(this._apiUrl, { items });
  }

  private readStorage(): CartItem[] {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(parsed)) return [];
      // Drop broken entries saved by older versions of the app
      return parsed
        .filter((i) => i?.product?._id && i.quantity > 0)
        .map((i) => ({ product: i.product, quantity: Number(i.quantity) }));
    } catch {
      return [];
    }
  }
}
