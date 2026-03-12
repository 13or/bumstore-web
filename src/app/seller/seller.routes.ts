import { Routes } from '@angular/router';
import { AuthGuard } from '../core/guards/auth.guard';
import { RoleGuard } from '../core/guards/role.guard';
import {SellerLayoutComponent} from '../core/layout/seller/seller-layout/seller-layout.component';


export const SELLER_ROUTES: Routes = [
  {
    path: '',
    component: SellerLayoutComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['ROLE_SELLER'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./dashboard/dashboard.component')
            .then(m => m.DashboardComponent)
      },
      {
        path: 'pos-sale',
        loadComponent: () =>
          import('./pos-sale/pos-sale.component')
            .then(m => m.PosSaleComponent)
      },

      {
        path: 'pos-products',
        loadComponent: () =>
          import('./pos-products/pos-products.component')
            .then(m => m.PosProductsComponent)
      },

      {
        path: 'pos-reports-sales',
        loadComponent: () =>
          import('./pos-reports-sales/pos-reports-sales.component')
            .then(m => m.PosReportsSalesComponent)
      },

      {
        path: 'pos-stock',
        loadComponent: () =>
          import('./pos-stock/pos-stock.component')
            .then(m => m.PosStockComponent)
      },

      {
        path: 'profile',
        loadComponent: () =>
          import('./profile/profile.component').then(m => m.ProfileComponent)
      },
      // tu ajouteras ici: units, categories, products, orders, etc.
    ]
  }
];
