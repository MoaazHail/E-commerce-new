import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { DEFAULT_SETTINGS, LocalizedText, StoreSettings } from '../../lib/types/settings';
import { TranslationService } from '../i18n/translation.service';

/** Global store settings (name, contact info, shipping, currency...) editable from the dashboard. */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private _http = inject(HttpClient);
  private _i18n = inject(TranslationService);
  private readonly _api = `${environment.apiUrl}/settings`;

  private readonly _settings = signal<StoreSettings>(DEFAULT_SETTINGS);
  readonly settings = this._settings.asReadonly();
  readonly currency = computed(() => this._settings().currency || '$');

  /** Called once on app start (see app-module). Never blocks the app if the API is down. */
  load(): void {
    this._http.get<{ data: StoreSettings }>(this._api).subscribe({
      next: ({ data }) => {
        this._settings.set(this.merge(data));
        this._i18n.applyDefault(data.defaultLanguage);
      },
      error: () => {},
    });
  }

  /**
   * conversionRate (optional, only when the currency changes): how many OLD currency units
   * equal 1 NEW unit, e.g. 54.77 when switching from EGP to $. All prices are then converted.
   */
  update(
    settings: StoreSettings,
    conversionRate?: number | null,
  ): Observable<{ data: StoreSettings; convertedProducts: number }> {
    return this._http
      .patch<{ data: StoreSettings; convertedProducts: number }>(this._api, {
        ...settings,
        ...(conversionRate ? { conversionRate } : {}),
      })
      .pipe(tap(({ data }) => this._settings.set(this.merge(data))));
  }

  /** Picks the text for the active language. */
  localized(text: LocalizedText | undefined): string {
    if (!text) return '';
    return text[this._i18n.lang()] || text.en || '';
  }

  shippingFor(subtotal: number): number {
    const { shippingFee, freeShippingThreshold } = this._settings();
    if (subtotal <= 0) return 0;
    if (freeShippingThreshold > 0 && subtotal >= freeShippingThreshold) return 0;
    return shippingFee || 0;
  }

  private merge(data: Partial<StoreSettings>): StoreSettings {
    return {
      ...DEFAULT_SETTINGS,
      ...data,
      announcement: { ...DEFAULT_SETTINGS.announcement, ...data.announcement },
      contact: {
        ...DEFAULT_SETTINGS.contact,
        ...data.contact,
        address: { ...DEFAULT_SETTINGS.contact.address, ...data.contact?.address },
      },
      social: { ...DEFAULT_SETTINGS.social, ...data.social },
    };
  }
}
