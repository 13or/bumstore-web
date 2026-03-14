import { QueryParams } from './common.model';

export type PurchaseStatus = 'DRAFT' | 'POSTED' | 'PARTIAL' | 'PAID' | 'CANCELLED' | 'RETURNED';

export interface PurchaseLine {
  productId: number;
  quantity: number;
  unitPrice: number;
  discountAmount?: number;
  taxAmount?: number;
}

export interface Purchase {
  id: number;
  reference?: string;
  supplierId: number;
  depotId: number;
  currencyId: number;
  status: PurchaseStatus;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  lines: PurchaseLine[];
  createdAt?: string;
  postedAt?: string;
}

export interface CreatePurchasePayload {
  supplierId: number;
  depotId: number;
  currencyId: number;
  note?: string;
  lines: PurchaseLine[];
}

export interface PostPurchasePayload {
  paidAmount?: number;
  cashRegisterId?: number;
  paymentNote?: string;
}

export interface PurchasePaymentPayload {
  amount: number;
  cashRegisterId: number;
  note?: string;
}

export interface PurchaseReturnPayload {
  lines: Array<{ productId: number; quantity: number; reason?: string }>;
  refundAmount?: number;
  refundCashRegisterId?: number;
  note?: string;
}

export interface PurchaseFilters extends QueryParams {
  supplierId?: number;
  depotId?: number;
  status?: PurchaseStatus;
}
