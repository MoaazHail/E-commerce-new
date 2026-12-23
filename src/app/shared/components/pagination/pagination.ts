import { Component, computed, input, output } from '@angular/core';

/** <app-pagination [currentPage]="page()" [totalPages]="pages()" (pageChange)="goTo($event)" /> */
@Component({
  selector: 'app-pagination',
  standalone: false,
  templateUrl: './pagination.html',
})
export class Pagination {
  currentPage = input.required<number>();
  totalPages = input.required<number>();
  /** How many page numbers are visible at once */
  windowSize = input<number>(5);

  pageChange = output<number>();

  pages = computed(() => {
    const total = this.totalPages();
    const size = Math.min(this.windowSize(), total);
    const start = Math.max(1, Math.min(this.currentPage() - Math.floor(size / 2), total - size + 1));
    return Array.from({ length: size }, (_, i) => start + i);
  });

  go(page: number) {
    if (page < 1 || page > this.totalPages() || page === this.currentPage()) return;
    this.pageChange.emit(page);
  }
}
