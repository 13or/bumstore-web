import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from '../../core/services/api-http.service';

@Injectable({ providedIn: 'root' })
export class PosStockService {

  private baseUrl = '/seller/pos';

  constructor(private api: ApiHttpService) {}

  getStock(): Observable<any[]> {
    return this.api.get<any[]>(`${this.baseUrl}/stock`);
  }
}
