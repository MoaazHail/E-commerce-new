import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { NotifyService } from '../../../../../core/services/notify.service';
import { ProfileService } from '../../../../../core/services/profile.service';

const passwordsValidator = (group: AbstractControl): ValidationErrors | null => {
  const { currentPassword, newPassword, confirmPassword } = group.value;
  const errors: ValidationErrors = {};
  if (newPassword && confirmPassword && newPassword !== confirmPassword) errors['mismatch'] = true;
  if (newPassword && currentPassword && newPassword === currentPassword) errors['samePassword'] = true;
  return Object.keys(errors).length ? errors : null;
};

/** Old password + new password + confirmation. */
@Component({
  selector: 'app-password-change',
  standalone: false,
  templateUrl: './password-change.html',
})
export class PasswordChange {
  private _profile = inject(ProfileService);
  private _notify = inject(NotifyService);

  saving = signal(false);
  showPasswords = signal(false);

  form = new FormGroup(
    {
      currentPassword: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      newPassword: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8)] }),
      confirmPassword: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    },
    { validators: passwordsValidator },
  );

  hasError(control: keyof typeof this.form.controls, error = 'required') {
    const c = this.form.controls[control];
    return c.hasError(error) && (c.dirty || c.touched);
  }

  groupError(error: 'mismatch' | 'samePassword') {
    return this.form.hasError(error) && this.form.controls.confirmPassword.touched;
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this._profile
      .changePassword(this.form.getRawValue())
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.form.reset();
          this._notify.success('profile.password.changed');
        },
        error: (err) => this._notify.apiError(err),
      });
  }
}
