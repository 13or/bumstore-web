// src/app/core/services/order.service.ts
import {Injectable} from '@angular/core';
import {ApiHttpService} from './api-http.service';

@Injectable({ providedIn: 'root' })
export class OrderService {
  constructor(private api: ApiHttpService) {}

  createOrder(order: any) {
    return this.api.post('/mobile/order/create', order);
  }

  getMyOrders() {
    return this.api.get('/mobile/orders/mines');
  }
}
