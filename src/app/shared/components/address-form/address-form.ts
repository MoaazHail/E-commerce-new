import { Component, DestroyRef, effect, inject, input, output, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AddressInput, SavedAddress } from '../../../lib/types/user';

export const EG_PHONE = /^01[0125][0-9]{8}$/;

/**
 * Address fields used by the profile address book (with its own buttons)
 * and by the cart checkout (showActions = false, the parent reads `valueChange`).
 */
@Component({
  selector: 'app-address-form',
  standalone: false,
  templateUrl: './address-form.html',
})
export class AddressForm {
  address = input<Partial<SavedAddress> | null>(null);
  /** Show the "label" (Home, Work...) and "default" fields — address book only */
  bookFields = input<boolean>(true);
  showActions = input<boolean>(true);
  submitText = input<string>('common.save');
  saving = input<boolean>(false);

  submitted = output<AddressInput>();
  cancelled = output<void>();
  valueChange = output<{ value: AddressInput; valid: boolean }>();

  form = new FormGroup({
    label: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(40)] }),
    details: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(EG_PHONE)] }),
    city: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    postalCode: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    isDefault: new FormControl(false, { nonNullable: true }),
  });

  constructor() {
    effect(() => {
      const address = this.address();
      untracked(() =>
        this.form.reset({
          label: address?.label ?? '',
          details: address?.details ?? '',
          phone: address?.phone ?? '',
          city: address?.city ?? '',
          postalCode: address?.postalCode ?? '',
          isDefault: address?.isDefault ?? false,
        }),
      );
    });

    this.form.valueChanges
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => this.valueChange.emit({ value: this.form.getRawValue(), valid: this.form.valid }));
  }

  hasError(control: keyof typeof this.form.controls, error = 'required') {
    const c = this.form.controls[control];
    return c.hasError(error) && (c.dirty || c.touched);
  }

  /** Lets a parent (e.g. the cart) show all errors at once. */
  markAllAsTouched() {
    this.form.markAllAsTouched();
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitted.emit(this.form.getRawValue());
  }
}
