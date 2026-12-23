import { inject, Pipe, PipeTransform } from '@angular/core';
import { SettingsService } from '../../core/services/settings.service';

/** "$12.50" for symbols, "12.50 EGP" for letter codes. */
export function formatPrice(value: number | null | undefined, currency: string): string {
  const amount = (Math.round(Number(value ?? 0) * 100) / 100).toFixed(2).replace(/\.00$/, '');
  return /^\p{L}{2,}$/u.test(currency) ? `${amount} ${currency}` : `${currency}${amount}`;
}

/**
 * {{ 12.5 | price }}               -> uses the store currency from the global settings
 * {{ order.total | price: order.currency }} -> uses the currency the order was placed in
 */
@Pipe({ name: 'price', standalone: false, pure: false })
export class PricePipe implements PipeTransform {
  private _settings = inject(SettingsService);

  transform(value: number | null | undefined, currency?: string | null): string {
    return formatPrice(value, currency || this._settings.currency());
  }
}
