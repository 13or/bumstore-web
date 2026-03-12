import { HttpInterceptorFn, HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';

export const refreshInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {

      // Token expiré détecté ?
      const msg = (error.error?.message || '').toLowerCase();

      if (error.status === 401 && msg.includes('expired')) {
        toast.showError("Session expirée, veuillez vous reconnecter.");
        auth.logout();
        window.location.href = "/auth/login";
        return throwError(() => error);
      }

      return throwError(() => error);
    })
  );
};
