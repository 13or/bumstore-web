import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from '../api-http.service';
import { ApiEnvelope } from '../../models/business/common.model';
import {
  CreatePurchasePayload,
  PostPurchasePayload,
  Purchase,
  PurchaseFilters,
  PurchasePaymentPayload,
  PurchaseReturnPayload
} from '../../models/business/purchase.model';

@Injectable({ providedIn: 'root' })
export class PurchaseCycleService {
  constructor(private api: ApiHttpService) {}

  list(filters?: PurchaseFilters): Observable<ApiEnvelope<Purchase[]>> {
    return this.api.get<ApiEnvelope<Purchase[]>>('/admin/purchases', filters);
  }

  createDraft(payload: CreatePurchasePayload): Observable<ApiEnvelope<Purchase>> {
    return this.api.post<ApiEnvelope<Purchase>>('/admin/purchases', payload);
  }

  postPurchase(purchaseId: number, payload?: PostPurchasePayload): Observable<ApiEnvelope<Purchase>> {
    return this.api.post<ApiEnvelope<Purchase>>(`/admin/purchases/${purchaseId}/post`, payload ?? {});
  }

  addPayment(purchaseId: number, payload: PurchasePaymentPayload): Observable<ApiEnvelope<Purchase>> {
    return this.api.post<ApiEnvelope<Purchase>>(`/admin/purchases/${purchaseId}/payment`, payload);
  }

  returnPurchase(purchaseId: number, payload: PurchaseReturnPayload): Observable<ApiEnvelope<Purchase>> {
    return this.api.post<ApiEnvelope<Purchase>>(`/admin/purchases/${purchaseId}/return`, payload);
  }
}
