import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslateParams, TranslationService } from './translation.service';

/**
 * Usage: {{ 'cart.title' | t }}  or  {{ 'cart.itemsCount' | t: { count: 3 } }}
 * Impure so the text updates as soon as the language changes.
 */
@Pipe({ name: 't', standalone: false, pure: false })
export class TranslatePipe implements PipeTransform {
  private _translation = inject(TranslationService);

  transform(key: string | null | undefined, params?: TranslateParams): string {
    return key ? this._translation.t(key, params) : '';
  }
}
