import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from '../api-http.service';
import { ApiEnvelope } from '../../models/business/common.model';
import {
  CreateSalePayload,
  Sale,
  SaleFilters,
  SalePaymentPayload
} from '../../models/business/sale.model';

@Injectable({ providedIn: 'root' })
export class SalesCycleService {
  constructor(private api: ApiHttpService) {}

  listAdminSales(filters?: SaleFilters): Observable<ApiEnvelope<Sale[]>> {
    return this.api.get<ApiEnvelope<Sale[]>>('/admin/sales', filters);
  }

  createAdminSale(payload: CreateSalePayload): Observable<ApiEnvelope<Sale>> {
    return this.api.post<ApiEnvelope<Sale>>('/admin/sales', payload);
  }

  createSellerPosSale(payload: CreateSalePayload): Observable<ApiEnvelope<Sale>> {
    return this.api.post<ApiEnvelope<Sale>>('/seller/pos/sales', payload);
  }

  addPayment(saleId: number, payload: SalePaymentPayload): Observable<ApiEnvelope<Sale>> {
    return this.api.post<ApiEnvelope<Sale>>(`/admin/sales/${saleId}/pay`, payload);
  }

  issueInvoice(saleId: number): Observable<ApiEnvelope<Sale>> {
    return this.api.post<ApiEnvelope<Sale>>(`/admin/sales/${saleId}/issue-invoice`, {});
  }

  downloadInvoicePdf(saleId: number): Observable<Blob> {
    return this.api.download(`/admin/sales/${saleId}/invoice-pdf`);
  }
}
