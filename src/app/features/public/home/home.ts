import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ProductService } from '../../../core/services/poduct.service';
import { CategoryService } from '../../../core/services/category.service';
import { Product } from '../../../lib/types/product';
import { Categories } from '../../../lib/types/category';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private _router = inject(Router);
  private _route = inject(ActivatedRoute);
  private _destroyRef = inject(DestroyRef);
  private _productService = inject(ProductService);
  private _categoryService = inject(CategoryService);

  categories = signal<Categories[]>([]);
  products = signal<Product[]>([]);
  todays = signal<Product[]>([]);

  isLoadingTodays = signal(false);
  isLoadingProducts = signal(false);

  // Pagination
  limit = signal(8);
  currentPage = signal(1);
  totalPages = signal(1);

  ngOnInit(): void {
    this.getTodays();
    this.getAllCategories();

    this._route.queryParamMap.pipe(takeUntilDestroyed(this._destroyRef)).subscribe((params) => {
      this.currentPage.set(Math.max(+(params.get('page') ?? 1) || 1, 1));
      this.getProducts();
    });
  }

  getProducts() {
    this.isLoadingProducts.set(true);
    this._productService
      .getAllProducts(this.currentPage(), this.limit())
      .pipe(finalize(() => this.isLoadingProducts.set(false)))
      .subscribe({
        next: (payload) => {
          this.products.set(payload.data ?? []);
          this.totalPages.set(payload.pagination?.totalPages ?? 1);
        },
        error: () => this.products.set([]),
      });
  }

  getTodays() {
    this.isLoadingTodays.set(true);
    this._productService
      .getTodays()
      .pipe(finalize(() => this.isLoadingTodays.set(false)))
      .subscribe({
        next: (payload) => this.todays.set(payload.data ?? []),
        error: () => this.todays.set([]),
      });
  }

  getAllCategories() {
    this._categoryService.getAllCategories().subscribe({
      next: (payload) => this.categories.set(payload.data?.categories ?? []),
    });
  }

  changePage(page: number) {
    this._router.navigate([], {
      relativeTo: this._route,
      queryParams: { page },
      queryParamsHandling: 'merge',
      fragment: 'products',
    });
  }
}
