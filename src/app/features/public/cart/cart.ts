import { Component, computed, inject, OnInit, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, finalize, of, switchMap } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { CallbackService } from '../../../core/services/callback.service';
import { NotifyService } from '../../../core/services/notify.service';
import { SettingsService } from '../../../core/services/settings.service';
import { ProfileService } from '../../../core/services/profile.service';
import { AddressForm } from '../../../shared/components/address-form/address-form';
import { MAX_ADDRESSES } from '../profile/components/address-book/address-book';
import { AddressInput } from '../../../lib/types/user';

type PaymentMethod = 'cash' | 'online';
const NEW_ADDRESS = 'new';

@Component({
  selector: 'app-cart',
  standalone: false,
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit {
  protected authService = inject(AuthService);
  protected cart = inject(CartService);
  protected profile = inject(ProfileService);
  private _settings = inject(SettingsService);
  private _orderService = inject(OrderService);
  private _callback = inject(CallbackService);
  private _notify = inject(NotifyService);
  private _router = inject(Router);

  readonly NEW_ADDRESS = NEW_ADDRESS;

  paymentMethod = signal<PaymentMethod>('cash');
  showPaymentWarning = signal(false);
  showClearConfirm = signal(false);
  isOrdering = signal(false);
  orderError = signal<string | null>(null);

  shipping = computed(() => this._settings.shippingFor(this.cart.subtotal()));
  total = computed(() => this.cart.subtotal() + this.shipping());
  freeShippingThreshold = computed(() => this._settings.settings().freeShippingThreshold);

  // ---- Address selection ----
  private _addressForm = viewChild(AddressForm);
  private _pickedAddress = signal<string | null>(null);
  newAddress = signal<{ value: AddressInput; valid: boolean } | null>(null);
  saveNewAddress = signal(true);

  /** Saved address id, or 'new'. Defaults to the default saved address. */
  selectedAddress = computed(() => {
    const picked = this._pickedAddress();
    const saved = this.profile.addresses();
    if (picked && (picked === NEW_ADDRESS || saved.some((a) => a._id === picked))) return picked;
    return this.profile.defaultAddress()?._id ?? NEW_ADDRESS;
  });
  usingNewAddress = computed(() => this.selectedAddress() === NEW_ADDRESS);
  canSaveNewAddress = computed(() => this.profile.addresses().length < MAX_ADDRESSES);
  /** New users: no saved address yet -> suggest saving one in the profile */
  showProfileHint = computed(
    () => this.authService.isAuthenticated() && this.profile.addressesLoaded() && !this.profile.addresses().length,
  );

  ngOnInit(): void {
    this.profile.loadAddresses();
    this.cart.refreshProducts();
  }

  selectAddress(id: string) {
    this._pickedAddress.set(id);
    this.orderError.set(null);
  }

  increase(productId: string, quantity: number) {
    this.cart.setQuantity(productId, quantity + 1);
  }

  decrease(productId: string, quantity: number) {
    this.cart.setQuantity(productId, quantity - 1);
  }

  removeItem(productId: string) {
    this.cart.remove(productId);
    this._notify.info('cart.removed');
  }

  clearCart() {
    this.cart.clear();
    this.showClearConfirm.set(false);
    this._notify.success('cart.cleared');
  }

  /** Online payment is not available yet -> warn the user and keep cash selected */
  selectOnlinePayment() {
    this.showPaymentWarning.set(true);
  }

  confirmCashPayment() {
    this.paymentMethod.set('cash');
    this.showPaymentWarning.set(false);
  }

  createCashOrder() {
    const address = this.resolveAddress();
    if (!address) return;

    const saveFirst = this.usingNewAddress() && this.saveNewAddress() && this.canSaveNewAddress();

    this.isOrdering.set(true);
    this.orderError.set(null);

    // 1. (optional) save the new address  2. sync the cart  3. create the order
    (saveFirst ? this.profile.addAddress(address).pipe(catchError(() => of(null))) : of(null))
      .pipe(
        switchMap(() => this.cart.syncToServer()),
        switchMap(() => this._orderService.createCashOrder(address)),
        finalize(() => this.isOrdering.set(false)),
      )
      .subscribe({
        next: () => {
          this._notify.success('cart.orderCreated');
          this.cart.clear();
          this._router.navigate(['/orders']);
        },
        error: (err) => this.orderError.set(err?.error?.message || 'common.somethingWrong'),
      });
  }

  login() {
    this._callback.navigate('auth/login');
  }

  private resolveAddress(): AddressInput | null {
    if (!this.usingNewAddress()) {
      return this.profile.addresses().find((a) => a._id === this.selectedAddress()) ?? null;
    }
    const entered = this.newAddress();
    if (!entered?.valid) {
      this._addressForm()?.markAllAsTouched();
      return null;
    }
    return entered.value;
  }
}
