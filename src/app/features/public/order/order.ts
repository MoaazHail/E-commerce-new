import { Component, inject, OnInit, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { OrderService } from '../../../core/services/order.service';
import { MyOrder, ShippingAddress } from '../../../lib/types/order';

type OrdersView = 'processing' | 'delivered';

@Component({
  selector: 'app-order',
  standalone: false,
  templateUrl: './order.html',
  styleUrl: './order.css',
})
export class Order implements OnInit {
  private _orderService = inject(OrderService);

  view = signal<OrdersView>('processing');
  orders = signal<MyOrder[]>([]);
  isLoading = signal(false);

  // Pagination
  readonly limit = 5;
  currentPage = signal(1);
  totalPages = signal(1);

  // Shipping address modal
  selectedAddress = signal<ShippingAddress | null | undefined>(undefined);

  ngOnInit(): void {
    this.getOrders();
  }

  setView(view: OrdersView) {
    if (view === this.view()) return;
    this.view.set(view);
    this.currentPage.set(1);
    this.getOrders();
  }

  changePage(page: number) {
    this.currentPage.set(page);
    this.getOrders();
  }

  getOrders() {
    this.isLoading.set(true);
    this._orderService
      .getMyOrders({ status: this.view(), page: this.currentPage(), limit: this.limit })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (payload) => {
          this.orders.set(payload.data?.orders ?? []);
          this.totalPages.set(payload.pagination?.totalPages ?? 1);
        },
        error: () => this.orders.set([]),
      });
  }

  openAddress(address: ShippingAddress | undefined) {
    this.selectedAddress.set(address ?? null);
  }

  closeAddress() {
    this.selectedAddress.set(undefined);
  }
}
