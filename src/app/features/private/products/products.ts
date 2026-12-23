import { Component, inject, OnInit, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { ProductService } from '../../../core/services/poduct.service';
import { CategoryService } from '../../../core/services/category.service';
import { NotifyService } from '../../../core/services/notify.service';
import { Product } from '../../../lib/types/product';
import { Categories } from '../../../lib/types/category';

/** Which modal is open. 'form' with product = null means "add". */
type ProductModal =
  | { type: 'none' }
  | { type: 'form'; product: Product | null }
  | { type: 'delete'; product: Product };

@Component({
  selector: 'app-products',
  standalone: false,
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products implements OnInit {
  private _productService = inject(ProductService);
  private _categoryService = inject(CategoryService);
  private _notify = inject(NotifyService);

  products = signal<Product[]>([]);
  categories = signal<Categories[]>([]);
  isLoading = signal(false);
  isDeleting = signal(false);

  // Search + pagination
  searchTerm = signal('');
  readonly limit = 10;
  currentPage = signal(1);
  totalPages = signal(1);
  totalItems = signal(0);

  modal = signal<ProductModal>({ type: 'none' });

  ngOnInit(): void {
    this.getData();
    this._categoryService.getAllCategories().subscribe({
      next: (payload) => this.categories.set(payload.data?.categories ?? []),
    });
  }

  getData() {
    this.isLoading.set(true);
    this._productService
      .searchProduct({
        keyword: this.searchTerm(),
        field: 'name',
        page: this.currentPage(),
        limit: this.limit,
      })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (payload) => {
          this.products.set(payload.data?.products ?? []);
          this.totalPages.set(payload.pagination?.totalPages ?? 1);
          this.totalItems.set(payload.pagination?.totalItems ?? 0);
        },
        error: (err) => this._notify.apiError(err),
      });
  }

  onSearch(term: string) {
    this.searchTerm.set(term);
    this.currentPage.set(1);
    this.getData();
  }

  changePage(page: number) {
    this.currentPage.set(page);
    this.getData();
  }

  // --- Modals ---
  openAdd() {
    this.modal.set({ type: 'form', product: null });
  }

  openEdit(product: Product) {
    this.modal.set({ type: 'form', product });
  }

  openDelete(product: Product) {
    this.modal.set({ type: 'delete', product });
  }

  closeModal() {
    this.modal.set({ type: 'none' });
  }

  onSaved() {
    this.closeModal();
    this.getData();
  }

  confirmDelete(product: Product) {
    this.isDeleting.set(true);
    this._productService
      .deleteProduct(product._id)
      .pipe(finalize(() => this.isDeleting.set(false)))
      .subscribe({
        next: () => {
          this._notify.success('dashboard.products.deleted');
          this.closeModal();
          // Go back one page if the last product of the page was removed
          if (this.products().length === 1 && this.currentPage() > 1) this.currentPage.update((p) => p - 1);
          this.getData();
        },
        error: (err) => this._notify.apiError(err),
      });
  }
}
