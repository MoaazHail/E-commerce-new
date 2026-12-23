import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { catchError, finalize, forkJoin, of, switchMap } from 'rxjs';
import { CategoryService } from '../../../core/services/category.service';
import { Categories } from '../../../lib/types/category';
import { Product } from '../../../lib/types/product';

export type ProductSort = 'newest' | 'priceAsc' | 'priceDesc' | 'nameAsc';

const SORTERS: Record<ProductSort, (a: Product, b: Product) => number> = {
  newest: () => 0, // the API already returns the newest first
  priceAsc: (a, b) => a.price - b.price,
  priceDesc: (a, b) => b.price - a.price,
  nameAsc: (a, b) => a.name.localeCompare(b.name),
};

/** /category/:id — hero (category image + title) and the products of that category. */
@Component({
  selector: 'app-category-details',
  standalone: false,
  templateUrl: './category-details.html',
  styleUrl: './category-details.css',
})
export class CategoryDetails implements OnInit {
  private _route = inject(ActivatedRoute);
  private _destroyRef = inject(DestroyRef);
  private _categoryService = inject(CategoryService);

  category = signal<Categories | null>(null);
  products = signal<Product[]>([]);
  isLoading = signal(true);
  notFound = signal(false);
  sort = signal<ProductSort>('newest');

  readonly sortOptions: ProductSort[] = ['newest', 'priceAsc', 'priceDesc', 'nameAsc'];

  sortedProducts = computed(() => [...this.products()].sort(SORTERS[this.sort()]));

  ngOnInit(): void {
    this._route.paramMap
      .pipe(
        switchMap((params) => {
          const id = params.get('id') ?? '';
          this.isLoading.set(true);
          this.notFound.set(false);
          return forkJoin({
            category: this._categoryService.getCategoryById(id),
            products: this._categoryService.getProductsByCategory(id).pipe(catchError(() => of(null))),
          }).pipe(
            catchError(() => of(null)),
            finalize(() => this.isLoading.set(false)),
          );
        }),
        takeUntilDestroyed(this._destroyRef),
      )
      .subscribe((result) => {
        const category = result?.category?.data?.category ?? null;
        this.category.set(category);
        this.notFound.set(!category);
        this.products.set(result?.products?.data?.products ?? []);
      });
  }

  onSortChange(value: string) {
    this.sort.set(value as ProductSort);
  }
}
