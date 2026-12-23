import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from '../../../../../core/services/auth.service';
import { NotifyService } from '../../../../../core/services/notify.service';
import { ProfileService } from '../../../../../core/services/profile.service';

const RESEND_SECONDS = 60;

/**
 * Secure email change:
 *  1. user enters the new email + current password -> backend sends a 6-digit code to the NEW email
 *  2. user types the code -> email is changed only if the code is correct
 */
@Component({
  selector: 'app-email-change',
  standalone: false,
  templateUrl: './email-change.html',
})
export class EmailChange {
  protected auth = inject(AuthService);
  private _profile = inject(ProfileService);
  private _notify = inject(NotifyService);

  step = signal<'request' | 'verify'>('request');
  pendingEmail = signal('');
  code = signal('');
  sending = signal(false);
  verifying = signal(false);
  codeError = signal<string | null>(null);
  resendIn = signal(0);
  canVerify = computed(() => /^\d{6}$/.test(this.code()) && !this.verifying());

  private _timer: ReturnType<typeof setInterval> | null = null;

  showPassword = signal(false);
  form = new FormGroup({
    newEmail: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopTimer());
  }

  hasError(control: 'newEmail' | 'password', error = 'required') {
    const c = this.form.controls[control];
    return c.hasError(error) && (c.dirty || c.touched);
  }

  sendCode() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { newEmail, password } = this.form.getRawValue();
    this.sending.set(true);
    this._profile
      .requestEmailChange(newEmail.trim(), password)
      .pipe(finalize(() => this.sending.set(false)))
      .subscribe({
        next: ({ newEmail: email }) => {
          this.pendingEmail.set(email);
          this.code.set('');
          this.codeError.set(null);
          this.step.set('verify');
          this.startTimer();
          this._notify.info('profile.email.codeSent', { email });
        },
        error: (err) => this._notify.apiError(err),
      });
  }

  resend() {
    if (this.resendIn() > 0) return;
    this.sendCode();
  }

  verify() {
    if (!this.canVerify()) return;
    this.verifying.set(true);
    this.codeError.set(null);
    this._profile
      .verifyEmailChange(this.code())
      .pipe(finalize(() => this.verifying.set(false)))
      .subscribe({
        next: () => {
          this._notify.success('profile.email.changed');
          this.reset();
        },
        error: (err) => {
          this.codeError.set(err?.error?.message || 'common.somethingWrong');
          this.code.set('');
        },
      });
  }

  cancel() {
    this._profile.cancelEmailChange().subscribe({ error: () => {} });
    this.reset();
  }

  private reset() {
    this.stopTimer();
    this.step.set('request');
    this.pendingEmail.set('');
    this.code.set('');
    this.codeError.set(null);
    this.form.reset();
  }

  private startTimer() {
    this.stopTimer();
    this.resendIn.set(RESEND_SECONDS);
    this._timer = setInterval(() => {
      this.resendIn.update((s) => Math.max(s - 1, 0));
      if (this.resendIn() === 0) this.stopTimer();
    }, 1000);
  }

  private stopTimer() {
    if (this._timer) clearInterval(this._timer);
    this._timer = null;
  }
}
