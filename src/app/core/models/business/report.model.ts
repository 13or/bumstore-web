import { QueryParams } from './common.model';

export interface KpiSummary {
  salesToday: number;
  salesMonth: number;
  purchasesToday: number;
  purchasesMonth: number;
  receivables: number;
  payables: number;
  lowStockProducts: number;
}

export interface ReportingFilters extends QueryParams {
  depotId?: number;
  posId?: number;
  userId?: number;
  currencyId?: number;
}

export interface StockAlertSummary {
  productId: number;
  productName: string;
  currentQty: number;
  minQty: number;
  locationLabel: string;
}

export interface PendingCreditSummary {
  saleId: number;
  customerName: string;
  dueAmount: number;
  dueDate?: string;
}
