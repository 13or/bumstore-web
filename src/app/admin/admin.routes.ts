import { Routes } from '@angular/router';
import { AuthGuard } from '../core/guards/auth.guard';
import { RoleGuard } from '../core/guards/role.guard';
import {AdminLayoutComponent} from '../core/layout/admin/admin-layout/admin-layout.component';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['ROLE_ADMIN', 'ROLE_SYSADMIN'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
      },

      {
        path: 'operations-center',
        data: { permissions: ['REPORT_VIEW', 'STOCK_VIEW', 'PURCHASE_VIEW', 'SALE_VIEW'] },
        loadComponent: () =>
          import('./operations-center/operations-center.component').then(m => m.OperationsCenterComponent)
      },
      {
        path: 'currencies',
        loadComponent: () =>
          import('./currencies/currencies.component').then(m => m.CurrenciesComponent)
      },
      {
        path: 'exchange-rates',
        loadComponent: () =>
          import('./exchange-rates/exchange-rates.componet').then(m => m.ExchangeRatesComponent)
      },
      {
        path: 'uoms',
        data: { permissions: ['UOM_VIEW'] },
        loadComponent: () =>
          import('./uom/uom.component').then(m => m.UomComponent)
      },
      {
        path: 'clients',
        loadComponent: () =>
          import('./clients/clients.component').then(m => m.ClientsComponent)
      },

      {
        path: 'depots',
        loadComponent: () =>
          import('./depot/depots.component').then(m => m.DepotsComponent)
      },
      {
        path: 'suppliers',
        loadComponent: () =>
          import('./suppliers/suppliers.component').then(m => m.SuppliersComponent)
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./categories/categories.component').then(m => m.CategoriesComponent)
      },
      {
        path: 'company',
        loadComponent: () =>
          import('./company/company.component')
            .then(m => m.CompanyComponent)
      },
      {
        path: 'pos',
        loadComponent: () =>
          import('./pos/point-of-sale.component').then(m => m.PointOfSaleComponent)
      },

      {
        path: 'motifs',
        loadComponent: () =>
          import('./motifs/motifs.component').then(m => m.MotifsComponent)
      },
      {
        path: 'ledger-accounts',
        loadComponent: () =>
          import('./ledger-account/ledger-account.component')
            .then(m => m.LedgerAccountComponent)
      },
      {
        path: 'journal-accounting',
        loadComponent: () =>
          import('./journal-accounting/journal-accounting.component')
            .then(m => m.JournalAccountingComponent)
      },

      {
        path: 'stock-depot-report',
        loadComponent: () =>
          import('./reports/stock-depot-report/stock-depot-report.component')
            .then(m => m.StockDepotReportComponent)
      },
      {
        path: 'stock-pos-report',
        loadComponent: () =>
          import('./reports/stock-pos-report/stock-pos-report.component')
            .then(m => m.StockPosReportComponent)
      },

      {
        path: 'sales-report',
        loadComponent: () =>
          import('./reports/sales-report/sales-report.component')
            .then(m => m.SalesReportComponent)
      },

      {
        path: 'purchases-report',
        loadComponent: () =>
          import('./reports/purchases-report/purchases-report.component')
            .then(m => m.PurchasesReportComponent)
      },

      {
        path: 'cash-report',
        loadComponent: () =>
          import('./reports/cash-report/cash-report.component')
            .then(m => m.CashReportComponent)
      },
      {
        path: 'cash-register',
        loadComponent: () =>
          import('./cash/cash-register.component').then(m => m.CashRegisterComponent)
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./products/products.component').then(m => m.ProductsComponent)
      },
      {
        path: 'product-prices',
        loadComponent: () =>
          import('./product-prices/product-prices.component')
            .then(m => m.ProductPricesComponent)
      },
      {
        path: 'stock-movements',
        loadComponent: () =>
          import('./stock-movement/stock-movements.component')
            .then(m => m.StockMovementsComponent)
      },
      {
        path: 'purchases',
        loadComponent: () =>
          import('./purchase/purchase.component')
            .then(m => m.PurchaseComponent)
      },
      {
        path: 'stock-balance',
        loadComponent: () =>
          import('./stock-balance/stock-balance.component')
            .then(m => m.StockBalanceComponent)
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./users/users.component').then(m => m.UsersComponent)
      },

      {
        path: 'roles',
        loadComponent: () =>
          import('./roles/roles.component').then(m => m.RolesComponent)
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
