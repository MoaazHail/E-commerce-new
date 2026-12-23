import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl } from '@angular/forms';
import { finalize } from 'rxjs';
import * as XLSX from 'xlsx';
import { OrderService, OrderStatusFilter } from '../../../core/services/order.service';
import { NotifyService } from '../../../core/services/notify.service';
import { SettingsService } from '../../../core/services/settings.service';
import { DashboardOrder } from '../../../lib/types/dashboard/order';

type OrderModal =
  | { type: 'none' }
  | { type: 'status'; order: DashboardOrder }
  | { type: 'delete'; order: DashboardOrder }
  | { type: 'address'; order: DashboardOrder }
  | { type: 'export' };

export type ExportScope = 'page' | 'all';

@Component({
  selector: 'app-orders',
  standalone: false,
  templateUrl: './orders.html',
  styleUrl: './orders.css',
})
export class Orders implements OnInit {
  private _orderService = inject(OrderService);
  private _notify = inject(NotifyService);
  private _settings = inject(SettingsService);

  orders = signal<DashboardOrder[]>([]);
  isLoading = signal(false);
  isSaving = signal(false);
  isExporting = signal(false);
  exportScope = signal<ExportScope>('page');

  // Filters + pagination
  searchTerm = signal('');
  status = signal<OrderStatusFilter>('all');
  readonly statusFilters: OrderStatusFilter[] = ['all', 'processing', 'completed'];
  readonly limit = 10;
  currentPage = signal(1);
  totalPages = signal(1);
  totalItems = signal(0);

  modal = signal<OrderModal>({ type: 'none' });
  statusControl = new FormControl<'delivered' | 'processing'>('processing', { nonNullable: true });

  ngOnInit(): void {
    this.getOrders();
  }

  getOrders() {
    this.isLoading.set(true);
    this._orderService
      .getAllOrders({
        page: this.currentPage(),
        limit: this.limit,
        status: this.status(),
        search: this.searchTerm(),
      })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (payload) => {
          this.orders.set(payload.data?.orders ?? []);
          this.totalPages.set(payload.pagination?.totalPages ?? 1);
          this.totalItems.set(payload.pagination?.totalItems ?? 0);
        },
        error: (err) => this._notify.apiError(err),
      });
  }

  onSearch(term: string) {
    this.searchTerm.set(term);
    this.currentPage.set(1);
    this.getOrders();
  }

  setStatus(status: OrderStatusFilter) {
    if (status === this.status()) return;
    this.status.set(status);
    this.currentPage.set(1);
    this.getOrders();
  }

  changePage(page: number) {
    this.currentPage.set(page);
    this.getOrders();
  }

  copyId(id: string) {
    navigator.clipboard?.writeText(id).then(() => this._notify.info('dashboard.orders.idCopied'));
  }

  // --- Modals ---
  openStatus(order: DashboardOrder) {
    this.statusControl.setValue(order.isDelivered ? 'delivered' : 'processing');
    this.modal.set({ type: 'status', order });
  }

  openDelete(order: DashboardOrder) {
    this.modal.set({ type: 'delete', order });
  }

  openAddress(order: DashboardOrder) {
    this.modal.set({ type: 'address', order });
  }

  closeModal() {
    this.modal.set({ type: 'none' });
  }

  saveStatus(order: DashboardOrder) {
    const delivered = this.statusControl.value === 'delivered';
    this.isSaving.set(true);
    this._orderService
      .updateOrder(order._id, { isDelivered: delivered, isPaid: delivered })
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: () => {
          this._notify.success('dashboard.orders.updated');
          this.closeModal();
          this.getOrders();
        },
        error: (err) => this._notify.apiError(err),
      });
  }

  confirmDelete(order: DashboardOrder) {
    this.isSaving.set(true);
    this._orderService
      .deleteOrder(order._id)
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: () => {
          this._notify.success('dashboard.orders.deleted');
          this.closeModal();
          if (this.orders().length === 1 && this.currentPage() > 1) this.currentPage.update((p) => p - 1);
          this.getOrders();
        },
        error: (err) => this._notify.apiError(err),
      });
  }

  // --- Export ---
  openExport() {
    this.exportScope.set('page');
    this.modal.set({ type: 'export' });
  }

  /** Exports the current page, or every page matching the current search / status filter. */
  confirmExport() {
    if (this.exportScope() === 'page') {
      this.writeExcel(this.orders(), `Orders_page_${this.currentPage()}.xlsx`);
      this.closeModal();
      return;
    }

    this.isExporting.set(true);
    this._orderService
      .getAllOrders({
        page: 1,
        limit: Math.max(this.totalItems(), 1),
        status: this.status(),
        search: this.searchTerm(),
      })
      .pipe(finalize(() => this.isExporting.set(false)))
      .subscribe({
        next: (payload) => {
          this.writeExcel(payload.data?.orders ?? [], 'Orders_all.xlsx');
          this.closeModal();
        },
        error: (err) => this._notify.apiError(err),
      });
  }

  private writeExcel(orders: DashboardOrder[], fileName: string) {
    const dataToExport = orders.map((item) => ({
      ['Order ID']: item._id,
      ['Customer']: item.user?.email,
      ['Products']: item.cartItems.map((p) => p.product?.name).join(', '),
      ['Amount']: item.totalOrderPrice,
      ['Currency']: item.currency || this._settings.currency(),
      ['Status']: item.isDelivered ? 'Completed' : 'Processing',
      ['Date']: new Date(item.createdAt).toLocaleDateString('en-GB'),
    }));
    if (!dataToExport.length) {
      this._notify.info('dashboard.orders.exportEmpty');
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders');
    XLSX.writeFile(workbook, fileName);
    this._notify.success('dashboard.orders.exported', { count: dataToExport.length });
  }
}
