import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  CreatePurchasePayload,
  PostPurchasePayload,
  Purchase,
  PurchasePaymentPayload,
  PurchaseReturnPayload
} from '../../core/models/business/purchase.model';
import { PurchaseCycleService } from '../../core/services/business/purchase-cycle.service';

@Injectable({ providedIn: 'root' })
export class PurchaseService {
  constructor(private purchaseCycleService: PurchaseCycleService) {}

  list(): Observable<Purchase[]> {
    return this.purchaseCycleService.list().pipe(map((response) => response.data ?? []));
  }

  show(id: number): Observable<Purchase | undefined> {
    return this.purchaseCycleService.list({ page: 1, perPage: 1, search: String(id) }).pipe(
      map((response) => (response.data ?? []).find((purchase) => purchase.id === id))
    );
  }

  create(payload: CreatePurchasePayload): Observable<Purchase> {
    return this.purchaseCycleService.createDraft(payload).pipe(map((response) => response.data));
  }

  post(id: number, payload?: PostPurchasePayload): Observable<Purchase> {
    return this.purchaseCycleService.postPurchase(id, payload).pipe(map((response) => response.data));
  }

  addPayment(id: number, payload: PurchasePaymentPayload): Observable<Purchase> {
    return this.purchaseCycleService.addPayment(id, payload).pipe(map((response) => response.data));
  }

  returnPurchase(id: number, payload: PurchaseReturnPayload): Observable<Purchase> {
    return this.purchaseCycleService.returnPurchase(id, payload).pipe(map((response) => response.data));
  }
}
