import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, of, switchMap, tap } from 'rxjs';
import { AnalyticsService } from '../../../core/services/analytics.service';
import { TranslationService } from '../../../core/i18n/translation.service';
import { AnalyticsOverview, AnalyticsRange } from '../../../lib/types/analytics';
import { formatPrice } from '../../../shared/pipes/price.pipe';
import { categoryChart, CHART_COLORS, statusChart, trendChart, TrendMetric } from './dashboard.charts';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private _analytics = inject(AnalyticsService);
  private _i18n = inject(TranslationService);

  readonly ranges: AnalyticsRange[] = [7, 30, 90, 365];
  readonly colors = CHART_COLORS;

  // ----- Filters -----
  readonly range = signal<AnalyticsRange>(30);
  /** null = let the API pick (store currency, or the most used one) */
  readonly currency = signal<string | null>(null);
  readonly metric = signal<TrendMetric>('revenue');
  private readonly _reload = signal(0);

  // ----- Data -----
  readonly data = signal<AnalyticsOverview | null>(null);
  readonly isLoading = signal(true);
  readonly hasError = signal(false);

  constructor() {
    combineLatest([toObservable(this.range), toObservable(this.currency), toObservable(this._reload)])
      .pipe(
        tap(() => {
          this.isLoading.set(true);
          this.hasError.set(false);
        }),
        switchMap(([range, currency]) =>
          this._analytics.overview(range, currency).pipe(
            catchError(() => {
              this.hasError.set(true);
              return of(null);
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((data) => {
        if (data) this.data.set(data);
        this.isLoading.set(false);
      });
  }

  // ----- Derived values -----
  private readonly _ctx = computed(() => {
    this._i18n.lang(); // rebuild charts when the language changes
    const currency = this.data()?.currency ?? '';
    return {
      t: (key: string) => this._i18n.t(key),
      money: (value: number) => formatPrice(value, currency),
      locale: this._i18n.lang() === 'ar' ? 'ar-EG' : 'en-US',
      rtl: this._i18n.isRtl(),
    };
  });

  readonly trend = computed(() => {
    const data = this.data();
    return data ? trendChart(data, this.metric(), this._ctx()) : null;
  });
  readonly status = computed(() => {
    const data = this.data();
    return data ? statusChart(data, this._ctx()) : null;
  });
  readonly categories = computed(() => {
    const data = this.data();
    return data?.categories.length ? categoryChart(data, this._ctx()) : null;
  });

  readonly hasSales = computed(() => (this.data()?.kpis.orders.value ?? 0) > 0);
  readonly totalStatus = computed(() => {
    const s = this.data()?.status;
    return s ? s.delivered + s.processing : 0;
  });
  readonly fulfillmentRate = computed(() => {
    const total = this.totalStatus();
    return total ? Math.round(((this.data()?.status.delivered ?? 0) / total) * 100) : 0;
  });
  readonly paymentTotal = computed(() => this.data()?.payments.reduce((s, p) => s + p.orders, 0) ?? 0);
  readonly topProductMax = computed(() => Math.max(1, ...(this.data()?.topProducts.map((p) => p.quantity) ?? [1])));
  /** Shown when the figures are not in the store currency (orders kept in an old currency). */
  readonly showCurrencyNote = computed(() => {
    const data = this.data();
    return !!data && data.currency !== data.storeCurrency;
  });
  readonly currencyOptions = computed(() => {
    const data = this.data();
    if (!data) return [];
    const codes = new Set([data.storeCurrency, ...data.currencies.map((c) => c.code)]);
    return [...codes];
  });

  // ----- Actions -----
  setRange(range: AnalyticsRange) {
    this.range.set(range);
  }

  setCurrency(code: string) {
    this.currency.set(code);
  }

  refresh() {
    this._reload.update((n) => n + 1);
  }

  money(value: number): string {
    return formatPrice(value, this.data()?.currency ?? '');
  }

  date(iso: string): string {
    return new Date(iso).toLocaleString(this._ctx().locale, {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  percent(part: number, total: number): number {
    return total ? Math.round((part / total) * 100) : 0;
  }

  customerName(order: AnalyticsOverview['recentOrders'][number]): string {
    const name = order.user?.nameDetails;
    const full = name ? `${name.firstName ?? ''} ${name.lastName ?? ''}`.trim() : '';
    return full || order.user?.email || this._i18n.t('dashboard.overview.deletedUser');
  }

  initials(order: AnalyticsOverview['recentOrders'][number]): string {
    return this.customerName(order)
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }
}
