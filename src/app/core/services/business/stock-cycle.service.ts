import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from '../api-http.service';
import { ApiEnvelope } from '../../models/business/common.model';
import {
  CreateStockMovementPayload,
  StockBalance,
  StockBalanceFilters,
  StockMovement
} from '../../models/business/stock.model';

@Injectable({ providedIn: 'root' })
export class StockCycleService {
  constructor(private api: ApiHttpService) {}

  listMovements(params?: Record<string, unknown>): Observable<ApiEnvelope<StockMovement[]>> {
    return this.api.get<ApiEnvelope<StockMovement[]>>('/admin/stock-movements', params);
  }

  createDraft(payload: CreateStockMovementPayload): Observable<ApiEnvelope<StockMovement>> {
    return this.api.post<ApiEnvelope<StockMovement>>('/admin/stock-movements', payload);
  }

  postMovement(movementId: number): Observable<ApiEnvelope<StockMovement>> {
    return this.api.post<ApiEnvelope<StockMovement>>(`/admin/stock-movements/${movementId}/post`, {});
  }

  listBalances(filters?: StockBalanceFilters): Observable<ApiEnvelope<StockBalance[]>> {
    return this.api.get<ApiEnvelope<StockBalance[]>>('/admin/stock-balances', filters);
  }

  adjustBalance(payload: CreateStockMovementPayload): Observable<ApiEnvelope<StockMovement>> {
    return this.api.post<ApiEnvelope<StockMovement>>('/admin/stock-movements/adjustment', payload);
  }
}
