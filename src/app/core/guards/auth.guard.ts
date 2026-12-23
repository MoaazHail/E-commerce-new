import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotifyService } from '../services/notify.service';

/** Logged-in users only. Guests are sent to login and come back after signing in. */
export const userGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) return true;

  inject(NotifyService).warning('guards.usersOnly');
  return router.createUrlTree(['/auth/login'], { queryParams: { callback: state.url } });
};

/** Admins only. */
export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated() && authService.isAdmin()) return true;

  inject(NotifyService).error('guards.adminsOnly');
  return router.createUrlTree(['/']);
};

/** Guests only (login / register / forgot password). Logged-in users go back home. */
export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) return true;

  inject(NotifyService).info('guards.alreadyLoggedIn');
  return router.createUrlTree(['/']);
};
