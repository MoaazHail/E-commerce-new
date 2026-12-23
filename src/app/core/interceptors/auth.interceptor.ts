import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotifyService } from '../services/notify.service';

/**
 * Adds the JWT to every API request and logs the user out when the token is rejected.
 * Services therefore never have to build Authorization headers themselves.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const notify = inject(NotifyService);
  const token = authService.token();

  const request = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(request).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && token) {
        notify.warning('auth.sessionExpired');
        authService.logout();
      }
      return throwError(() => err);
    }),
  );
};
