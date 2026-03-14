import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const RoleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const expectedRoles = (route.data?.['roles'] as string[] | undefined) ?? [];
  const expectedPermissions = (route.data?.['permissions'] as string[] | undefined) ?? [];
  const requireAllPermissions = !!route.data?.['requireAllPermissions'];

  const hasRole = expectedRoles.length === 0 || auth.hasRole(expectedRoles);
  const userPermissions = auth.getUserPermissions();
  const hasPermission =
    expectedPermissions.length === 0 ||
    (requireAllPermissions
      ? expectedPermissions.every((permission) => userPermissions.includes(permission))
      : expectedPermissions.some((permission) => userPermissions.includes(permission)));

  if (hasRole && hasPermission) {
    return true;
  }

  return router.createUrlTree(['/forbidden']);
};
