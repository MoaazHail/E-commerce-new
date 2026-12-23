import { inject, Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TranslateParams, TranslationService } from '../i18n/translation.service';

/** Toaster wrapper that takes translation keys, so every message is shown in the active language. */
@Injectable({ providedIn: 'root' })
export class NotifyService {
  private _toastr = inject(ToastrService);
  private _i18n = inject(TranslationService);

  success(key: string, params?: TranslateParams) {
    this._toastr.success(this._i18n.t(key, params), this._i18n.t('common.success'));
  }

  error(key: string, params?: TranslateParams) {
    this._toastr.error(this._i18n.t(key, params), this._i18n.t('common.error'));
  }

  warning(key: string, params?: TranslateParams) {
    this._toastr.warning(this._i18n.t(key, params), this._i18n.t('common.warning'));
  }

  info(key: string, params?: TranslateParams) {
    this._toastr.info(this._i18n.t(key, params), this._i18n.t('common.info'));
  }

  /** Shows the server message when there is one, otherwise the translated fallback. */
  apiError(err: any, fallbackKey = 'common.somethingWrong') {
    const message = err?.error?.message;
    this._toastr.error(message || this._i18n.t(fallbackKey), this._i18n.t('common.error'));
  }
}
