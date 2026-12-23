import { Component, effect, inject, signal, untracked } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from '../../../../../core/services/auth.service';
import { NotifyService } from '../../../../../core/services/notify.service';
import { ProfileService } from '../../../../../core/services/profile.service';
import { ProfileForm } from '../../../../../lib/types/user';

/** Same fields as the register form, except email and password (they have their own secure flows). */
@Component({
  selector: 'app-profile-info',
  standalone: false,
  templateUrl: './profile-info.html',
})
export class ProfileInfo {
  private _auth = inject(AuthService);
  private _profile = inject(ProfileService);
  private _notify = inject(NotifyService);

  saving = signal(false);

  form = new FormGroup({
    firstName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    maidenName: new FormControl('', { nonNullable: true }),
    lastName: new FormControl('', { nonNullable: true }),
    age: new FormControl<number | null>(null, [Validators.required, Validators.min(1), Validators.max(120)]),
    gender: new FormControl<'Male' | 'Female' | ''>('', { nonNullable: true, validators: [Validators.required] }),
  });

  constructor() {
    // Fill the form from the session user (refreshed by the profile page), unless the user is typing
    effect(() => {
      const user = this._auth.currentUser();
      untracked(() => {
        if (!user || this.form.dirty) return;
        this.form.reset({
          firstName: user.nameDetails?.firstName ?? '',
          maidenName: user.nameDetails?.maidenName ?? '',
          lastName: user.nameDetails?.lastName ?? '',
          age: user.age ?? null,
          gender: user.gender ?? '',
        });
      });
    });
  }

  hasError(control: keyof typeof this.form.controls, error = 'required') {
    const c = this.form.controls[control];
    return c.hasError(error) && (c.dirty || c.touched);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this._profile
      .updateMe(this.form.getRawValue() as ProfileForm)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.form.markAsPristine();
          this._notify.success('profile.info.saved');
        },
        error: (err) => this._notify.apiError(err),
      });
  }
}
