import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {

      // 401 Unauthorized
      if (error.status === 401) {
        toast.showError("Votre session a expiré, veuillez vous reconnecter.");
        auth.logout();
        window.location.href = "/auth/login";
      }

      // 403 Forbidden
      else if (error.status === 403) {
        toast.showError("Vous n'avez pas les permissions nécessaires.");
      }

      // 400 Bad Request
      else if (error.status === 400) {
        toast.showError(error.error?.message || "Requête invalide.");
      }

      // 500 Internal Server Error
      else if (error.status === 500) {
        toast.showError("Erreur serveur interne.");
      }

      return throwError(() => error);
    })
  );
};
