import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { finalize, switchMap } from 'rxjs';
import { ProductService } from '../../../core/services/poduct.service';
import { CartService } from '../../../core/services/cart.service';
import { WishlistService } from '../../../core/services/wishlist.service';
import { Product } from '../../../lib/types/product';

@Component({
  selector: 'app-product-details',
  standalone: false,
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails implements OnInit {
  private _route = inject(ActivatedRoute);
  private _destroyRef = inject(DestroyRef);
  private _productService = inject(ProductService);
  protected cart = inject(CartService);
  protected wishlist = inject(WishlistService);

  product = signal<Product | null>(null);
  isLoading = signal(true);
  notFound = signal(false);
  quantity = signal(1);

  stock = computed(() => this.product()?.stock ?? 0);
  inCart = computed(() => (this.product() ? this.cart.quantityOf(this.product()!._id) : 0));
  /** How many more units can still be added without exceeding the stock */
  available = computed(() => Math.max(this.stock() - this.inCart(), 0));
  inWishlist = computed(() => !!this.product() && this.wishlist.has(this.product()!._id));

  ngOnInit(): void {
    // Subscribe to the param so navigating from one product to another (e.g. from the search) reloads
    this._route.paramMap
      .pipe(
        switchMap((params) => {
          this.isLoading.set(true);
          this.notFound.set(false);
          this.quantity.set(1);
          return this._productService
            .getProductById(params.get('id') ?? '')
            .pipe(finalize(() => this.isLoading.set(false)));
        }),
        takeUntilDestroyed(this._destroyRef),
      )
      .subscribe({
        next: (payload) => this.product.set(payload.data),
        error: () => {
          this.product.set(null);
          this.notFound.set(true);
        },
      });
  }

  changeQuantity(delta: number) {
    this.quantity.update((q) => Math.min(Math.max(q + delta, 1), Math.max(this.available(), 1)));
  }

  addToCart() {
    const product = this.product();
    if (product && this.cart.add(product, this.quantity())) this.quantity.set(1);
  }
}
