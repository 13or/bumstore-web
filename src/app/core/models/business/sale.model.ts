import { QueryParams } from './common.model';

export type SaleStatus = 'DRAFT' | 'POSTED' | 'PARTIAL' | 'PAID' | 'CANCELLED' | 'RETURNED';
export type InvoiceStatus = 'PENDING' | 'ISSUED';

export interface SaleLinePayload {
  productId: number;
  quantity: number;
  unitPrice?: number;
  discountAmount?: number;
  taxAmount?: number;
}

export interface CreateSalePayload {
  customerId?: number;
  currencyId?: number;
  depotId?: number;
  posId?: number;
  note?: string;
  lines?: SaleLinePayload[];
  items?: Array<{ product_id: number; unit_id?: number; qty: number; unit_price?: number }>; // compat legacy POS
  paidAmount?: number;
  cashRegisterId?: number;
}

export interface Sale {
  id: number;
  reference?: string;
  customerId?: number;
  currencyId?: number;
  status: SaleStatus;
  invoiceStatus?: InvoiceStatus;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  createdAt?: string;
}

export interface SalePaymentPayload {
  amount: number;
  cashRegisterId: number;
  note?: string;
}

export interface SaleFilters extends QueryParams {
  customerId?: number;
  status?: SaleStatus;
  posId?: number;
  depotId?: number;
}
