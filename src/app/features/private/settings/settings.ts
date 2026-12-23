import { Component, computed, effect, inject, OnInit, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { SettingsService } from '../../../core/services/settings.service';
import { NotifyService } from '../../../core/services/notify.service';
import { StoreSettings } from '../../../lib/types/settings';
import { formatPrice } from '../../../shared/pipes/price.pipe';

const text = (required = false) =>
  new FormControl('', { nonNullable: true, validators: required ? [Validators.required] : [] });
const url = () => new FormControl('', { nonNullable: true, validators: [Validators.pattern(/^(https?:\/\/.+)?$/i)] });
const localized = (required = false) => new FormGroup({ en: text(required), ar: text(required) });
const money = () =>
  new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0)] });

/** Amount (in the old currency) used to preview the conversion. */
const PREVIEW_AMOUNT = 100;

/** Dashboard page where the admin edits every global store setting. */
@Component({
  selector: 'app-settings',
  standalone: false,
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings implements OnInit {
  private _settings = inject(SettingsService);
  private _notify = inject(NotifyService);

  isSaving = signal(false);
  showConvertConfirm = signal(false);

  form = new FormGroup({
    storeName: text(true),
    currency: text(true),
    defaultLanguage: new FormControl<'en' | 'ar'>('en', { nonNullable: true }),
    announcement: localized(),
    contact: new FormGroup({
      phone: text(),
      email: new FormControl('', { nonNullable: true, validators: [Validators.email] }),
      supportEmail: new FormControl('', { nonNullable: true, validators: [Validators.email] }),
      address: localized(),
    }),
    social: new FormGroup({ facebook: url(), instagram: url(), twitter: url() }),
    shippingFee: money(),
    freeShippingThreshold: money(),
  });

  // ---------- Currency conversion ----------
  /** How many OLD currency units equal 1 NEW unit (e.g. 54.77 EGP = 1 $). */
  rateControl = new FormControl<number | null>(null, [Validators.min(0.000001)]);
  convertPrices = signal(true);

  private _currencyValue = toSignal(this.form.controls.currency.valueChanges, { initialValue: '' });
  private _rateValue = toSignal(this.rateControl.valueChanges, { initialValue: null });
  private _formValue = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  oldCurrency = computed(() => this._settings.settings().currency);
  newCurrency = computed(() => (this._currencyValue() ?? '').trim());
  currencyChanged = computed(() => !!this.newCurrency() && this.newCurrency() !== this.oldCurrency());
  rate = computed(() => {
    const rate = Number(this._rateValue());
    return Number.isFinite(rate) && rate > 0 ? rate : null;
  });
  needsRate = computed(() => this.currencyChanged() && this.convertPrices());

  /** "100 EGP -> 1.83 $" */
  preview = computed(() => {
    const rate = this.rate();
    if (!rate) return null;
    return {
      from: formatPrice(PREVIEW_AMOUNT, this.oldCurrency()),
      to: formatPrice(PREVIEW_AMOUNT / rate, this.newCurrency()),
      shippingFee: formatPrice((this._formValue().shippingFee ?? 0) / rate, this.newCurrency()),
      freeShipping: formatPrice((this._formValue().freeShippingThreshold ?? 0) / rate, this.newCurrency()),
    };
  });

  constructor() {
    // Fill the form whenever the settings are (re)loaded, unless the admin is editing
    effect(() => {
      const settings = this._settings.settings();
      untracked(() => {
        if (!this.form.dirty) this.resetForm(settings);
      });
    });
  }

  ngOnInit(): void {
    this._settings.load();
  }

  invalid(path: string): boolean {
    const control = this.form.get(path);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  rateInvalid(): boolean {
    return this.needsRate() && !this.rate() && this.rateControl.touched;
  }

  reset() {
    this.resetForm(this._settings.settings());
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.needsRate()) {
      this.rateControl.markAsTouched();
      if (!this.rate()) return;
      this.showConvertConfirm.set(true); // converting every price deserves a confirmation
      return;
    }
    this.submit(null);
  }

  confirmConversion() {
    this.submit(this.rate());
  }

  private submit(rate: number | null) {
    this.isSaving.set(true);
    this._settings
      .update(this.form.getRawValue() as StoreSettings, rate)
      .pipe(
        finalize(() => {
          this.isSaving.set(false);
          this.showConvertConfirm.set(false);
        }),
      )
      .subscribe({
        next: ({ convertedProducts }) => {
          this.resetForm(this._settings.settings());
          if (rate) this._notify.success('dashboard.settings.pricesConverted', { count: convertedProducts });
          else this._notify.success('dashboard.settings.saved');
        },
        error: (err) => this._notify.apiError(err),
      });
  }

  private resetForm(settings: StoreSettings) {
    this.form.reset(settings);
    this.rateControl.reset(null);
    this.convertPrices.set(true);
  }
}
