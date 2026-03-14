import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiHttpService } from '../api-http.service';
import { ApiEnvelope } from '../../models/business/common.model';
import {
  KpiSummary,
  PendingCreditSummary,
  ReportingFilters,
  StockAlertSummary
} from '../../models/business/report.model';

@Injectable({ providedIn: 'root' })
export class OperationsReportingService {
  constructor(private api: ApiHttpService) {}

  kpis(filters?: ReportingFilters): Observable<ApiEnvelope<KpiSummary>> {
    return this.api
      .get<ApiEnvelope<Record<string, unknown>>>('/admin/reports/kpis', filters)
      .pipe(
        map((response) => ({
          ...response,
          data: this.normalizeKpis(response?.data)
        }))
      );
  }

  sales(filters?: ReportingFilters): Observable<ApiEnvelope<Record<string, unknown>>> {
    return this.api.get<ApiEnvelope<Record<string, unknown>>>('/admin/reports/sales', filters);
  }

  purchases(filters?: ReportingFilters): Observable<ApiEnvelope<Record<string, unknown>>> {
    return this.api.get<ApiEnvelope<Record<string, unknown>>>('/admin/reports/purchases', filters);
  }

  cash(filters?: ReportingFilters): Observable<ApiEnvelope<Record<string, unknown>>> {
    return this.api.get<ApiEnvelope<Record<string, unknown>>>('/admin/reports/cash', filters);
  }

  stockDepot(filters?: ReportingFilters): Observable<ApiEnvelope<Record<string, unknown>>> {
    return this.api.get<ApiEnvelope<Record<string, unknown>>>('/admin/reports/stock-depot', filters);
  }

  stockPos(filters?: ReportingFilters): Observable<ApiEnvelope<Record<string, unknown>>> {
    return this.api.get<ApiEnvelope<Record<string, unknown>>>('/admin/reports/stock-pos', filters);
  }

  lowStockAlerts(): Observable<ApiEnvelope<StockAlertSummary[]>> {
    return this.api
      .get<ApiEnvelope<Array<Record<string, unknown>>>>('/admin/alerts/low-stock')
      .pipe(
        map((response) => ({
          ...response,
          data: (response?.data ?? []).map((item) => this.normalizeLowStock(item))
        }))
      );
  }

  pendingCredits(): Observable<ApiEnvelope<PendingCreditSummary[]>> {
    return this.api
      .get<ApiEnvelope<Array<Record<string, unknown>>>>('/admin/alerts/pending-credits')
      .pipe(
        map((response) => ({
          ...response,
          data: (response?.data ?? []).map((item) => this.normalizePendingCredit(item))
        }))
      );
  }

  private normalizeKpis(data: Record<string, unknown> | undefined): KpiSummary {
    const sales = (data?.['sales'] as Record<string, unknown> | undefined) ?? {};
    const purchases = (data?.['purchases'] as Record<string, unknown> | undefined) ?? {};

    return {
      salesToday: Number(sales['today'] ?? data?.['salesToday'] ?? 0),
      salesMonth: Number(sales['month'] ?? data?.['salesMonth'] ?? 0),
      purchasesToday: Number(purchases['today'] ?? data?.['purchasesToday'] ?? 0),
      purchasesMonth: Number(purchases['month'] ?? data?.['purchasesMonth'] ?? 0),
      receivables: Number(data?.['receivables'] ?? 0),
      payables: Number(data?.['payables'] ?? 0),
      lowStockProducts: Number(data?.['low_stock_products'] ?? data?.['lowStockProducts'] ?? 0)
    };
  }

  private normalizeLowStock(item: Record<string, unknown>): StockAlertSummary {
    const product = (item['product'] as Record<string, unknown> | undefined) ?? {};

    return {
      productId: Number(item['product_id'] ?? 0),
      productName: String(product['name'] ?? item['productName'] ?? 'Produit'),
      currentQty: Number(item['qty'] ?? item['currentQty'] ?? 0),
      minQty: Number(item['min_qty'] ?? item['minQty'] ?? 0),
      locationLabel: String(item['location'] ?? item['locationLabel'] ?? '-')
    };
  }

  private normalizePendingCredit(item: Record<string, unknown>): PendingCreditSummary {
    return {
      saleId: Number(item['sale_id'] ?? item['saleId'] ?? 0),
      customerName: String(item['customer_name'] ?? item['customerName'] ?? 'Client'),
      dueAmount: Number(item['due_amount'] ?? item['dueAmount'] ?? 0),
      dueDate: (item['due_date'] as string | undefined) ?? (item['dueDate'] as string | undefined)
    };
  }
}
