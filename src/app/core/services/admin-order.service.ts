// src/app/core/services/admin-order.service.ts
import {Injectable} from '@angular/core';
import {ApiHttpService} from './api-http.service';

@Injectable({ providedIn: 'root' })
export class AdminOrderService {
  constructor(private api: ApiHttpService) {}

  // TODO: adapter avec les bons endpoints une fois disponibles
  listOrders(status?: string) {
    return this.api.get('/orders/list', { status });
  }

  setPreparationTime(orderId: number, minutes: number) {
    return this.api.patch(`/orders/${orderId}/prep-time`, { minutes });
  }

  assignToDelivery(orderId: number, deliveryUserId: number) {
    return this.api.patch(`/orders/${orderId}/assign`, { deliveryUserId });
  }
}
