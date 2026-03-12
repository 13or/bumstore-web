import { Routes } from '@angular/router';
import { MainLayoutComponent } from './core/layout/main-layout/main-layout.component';
import {SELLER_ROUTES} from './seller/seller.routes';

export const appRoutes: Routes = [

  // Public
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: '', loadComponent: () => import('./public/auth/login/login.component')
          .then(m => m.LoginComponent) },
      { path: 'auth/login', loadComponent: () => import('./public/auth/login/login.component')
          .then(m => m.LoginComponent) },
      { path: 'auth/activate', loadComponent: () => import('./public/auth/activate-account/activate-account.component')
          .then(m => m.ActivateAccountComponent) },
      { path: 'auth/forgot', loadComponent: () => import('./public/auth/forgot-password/forgot-password.component')
          .then(m => m.ForgotPasswordComponent) },
      { path: 'auth/reset', loadComponent: () => import('./public/auth/reset-password/reset-password.component')
          .then(m => m.ResetPasswordComponent) },
    ]
  },

  // Auth (login, register…)


  // ADMIN
  {
    path: 'admin',
    loadChildren: () => import("./admin/admin.routes").then(m => m.ADMIN_ROUTES)        // 👈 Protections admin
  },
  {
    path: 'seller',
    loadChildren: () => import("./seller/seller.routes").then(m => m.SELLER_ROUTES)        // 👈 Protections admin
  }

];
