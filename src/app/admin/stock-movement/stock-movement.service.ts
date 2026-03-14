import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiHttpService } from '../../core/services/api-http.service';
import {
  CreateStockMovementPayload,
  StockMovement
} from '../../core/models/business/stock.model';
import { StockCycleService } from '../../core/services/business/stock-cycle.service';

@Injectable({ providedIn: 'root' })
export class StockMovementService {
  private readonly baseUrl = '/admin/stock-movements';

  constructor(
    private stockCycleService: StockCycleService,
    private api: ApiHttpService
  ) {}

  list(): Observable<StockMovement[]> {
    return this.stockCycleService.listMovements().pipe(map((response) => response.data ?? []));
  }

  create(data: CreateStockMovementPayload): Observable<StockMovement> {
    return this.stockCycleService.createDraft(data).pipe(map((response) => response.data));
  }

  post(id: number): Observable<StockMovement> {
    return this.stockCycleService.postMovement(id).pipe(map((response) => response.data));
  }

  update(id: number, data: Record<string, unknown>): Observable<unknown> {
    return this.api.put(`${this.baseUrl}/${id}`, data);
  }

  delete(id: number): Observable<unknown> {
    return this.api.delete(`${this.baseUrl}/${id}`);
  }

  downloadInitialStockTemplate(): Observable<Blob> {
    return this.api.download(
      `${this.baseUrl}/initial-stock-template`,
      undefined,
      'initial-stock-template.xlsx'
    );
  }
}
