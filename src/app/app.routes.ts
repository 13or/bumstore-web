import { Routes } from '@angular/router';
import { MainLayoutComponent } from './core/layout/main-layout/main-layout.component';

export const appRoutes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./public/auth/login/login.component').then((m) => m.LoginComponent)
      },
      {
        path: 'auth/login',
        loadComponent: () => import('./public/auth/login/login.component').then((m) => m.LoginComponent)
      },
      {
        path: 'auth/activate',
        loadComponent: () =>
          import('./public/auth/activate-account/activate-account.component').then((m) => m.ActivateAccountComponent)
      },
      {
        path: 'auth/forgot',
        loadComponent: () =>
          import('./public/auth/forgot-password/forgot-password.component').then((m) => m.ForgotPasswordComponent)
      },
      {
        path: 'auth/reset',
        loadComponent: () =>
          import('./public/auth/reset-password/reset-password.component').then((m) => m.ResetPasswordComponent)
      }
    ]
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES)
  },
  {
    path: 'seller',
    loadChildren: () => import('./seller/seller.routes').then((m) => m.SELLER_ROUTES)
  },
  {
    path: 'forbidden',
    loadComponent: () => import('./shared/pages/forbidden/forbidden.component').then((m) => m.ForbiddenComponent)
  },
  {
    path: '**',
    loadComponent: () => import('./shared/pages/not-found/not-found.component').then((m) => m.NotFoundComponent)
  }
];
