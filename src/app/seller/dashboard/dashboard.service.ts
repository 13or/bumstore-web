import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from '../../core/services/api-http.service';

@Injectable({ providedIn: 'root' })
export class DashboardService {

  constructor(private api: ApiHttpService) {}

  /** Produits + prix POS (catalogue) */
  products(): Observable<any> {
    return this.api.get('/seller/pos/products');
  }

  /** Stock du POS */
  stock(): Observable<any[]> {
    return this.api.get<any[]>('/seller/pos/stock');
  }

  /** Rapport ventes par période (retourne la liste des ventes) */
  report(params: { from: string; to: string }): Observable<any[]> {
    return this.api.get<any[]>('/seller/pos/reports/sales', params);
  }
}
