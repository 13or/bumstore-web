import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {ApiHttpService} from '../../core/services/api-http.service';

@Injectable({ providedIn: 'root' })
export class StockBalanceService {

  private baseUrl = '/admin/stock-balances';

  constructor(private api: ApiHttpService) {}

  list(): Observable<any[]> {
    return this.api.get<any[]>(this.baseUrl);
  }

  updateMinMax(id: number, payload: { id?: number, min_qty?: number; max_qty?: number }) {
    return this.api.put(`${this.baseUrl}/${id}`, payload);
  }

  importInitStockExcel(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    return this.api.post<any>(`${this.baseUrl}/import-init-stock`, fd);
  }
}
