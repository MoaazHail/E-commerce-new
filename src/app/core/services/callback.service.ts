import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class CallbackService {
  private _router = inject(Router);

  /** Navigates to e.g. 'auth/login' and remembers the current page to come back after login. */
  navigate(navigate: string) {
    this._router.navigate([`/${navigate.replace(/^\//, '')}`], {
      queryParams: { callback: this._router.url },
    });
  }
}
