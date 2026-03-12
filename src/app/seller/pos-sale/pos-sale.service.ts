import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from '../../core/services/api-http.service';

@Injectable({ providedIn: 'root' })
export class PosSaleService {
  private baseUrl = '/seller/pos';

  constructor(private api: ApiHttpService) {}

  products(): Observable<any> {
    return this.api.get<any>(`${this.baseUrl}/products`);
  }

  stock(): Observable<any[]> {
    return this.api.get<any[]>(`${this.baseUrl}/stock`);
  }

  createSale(payload: any): Observable<any> {
    return this.api.post<any>(`${this.baseUrl}/sales`, payload);
  }
}
