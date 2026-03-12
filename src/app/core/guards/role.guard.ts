import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const RoleGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const expectedRoles = route.data?.['roles'] || [];
  const userRoles = auth.getUserRoles();
  const hasRole = expectedRoles.some((r: string) => userRoles.includes(r));

  if (!hasRole) return router.createUrlTree(['/']);
  return true;
};
