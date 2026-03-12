import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {ApiHttpService} from '../../core/services/api-http.service';

@Injectable({ providedIn: 'root' })
export class PurchaseService {

  private baseUrl = '/admin/purchases';

  constructor(private api: ApiHttpService) {}

  list(): Observable<any> {
    return this.api.get(this.baseUrl);
  }

  show(id: number) {
    return this.api.get(`${this.baseUrl}/${id}`);
  }

  create(payload: any) {
    return this.api.post(this.baseUrl, payload);
  }

  post(id: number, payload?: { paid_amount?: number }) {
    return this.api.post(`${this.baseUrl}/${id}/post`, payload || {});
  }

  addPayment(id: number, payload: { amount: number; note?: string }) {
    return this.api.post(`${this.baseUrl}/${id}/payment`, payload);
  }

  returnPurchase(id: number, payload: any) {
    return this.api.post(`${this.baseUrl}/${id}/return`, payload);
  }
}
