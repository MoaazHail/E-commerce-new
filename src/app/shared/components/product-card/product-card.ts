import { Component, computed, inject, input } from '@angular/core';
import { Product } from '../../../lib/types/product';
import { CartService } from '../../../core/services/cart.service';
import { WishlistService } from '../../../core/services/wishlist.service';

/**
 * Product card used by the home page, category details and wishlist.
 * Add to cart / wishlist go through the shared services, so every page behaves the same.
 */
@Component({
  selector: 'app-product-card',
  standalone: false,
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
})
export class ProductCard {
  protected cart = inject(CartService);
  protected wishlist = inject(WishlistService);

  product = input.required<Product>();
  /** Translation key of an optional badge (e.g. "home.todaysOffer") */
  badge = input<string | null>(null);

  inWishlist = computed(() => this.wishlist.has(this.product()._id));
  outOfStock = computed(() => (this.product().stock ?? 1) <= 0);
  inCart = computed(() => this.cart.quantityOf(this.product()._id) > 0);
}
