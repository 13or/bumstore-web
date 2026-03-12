import { Injectable } from '@angular/core';
import { ApiHttpService } from '../../core/services/api-http.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DashboardService {

  constructor(private api: ApiHttpService) {}

  /* 📊 KPI */
  salesSummary(params: any): Observable<any> {
    return this.api.get('/admin/reports/sales', params);
  }

  purchasesSummary(params: any): Observable<any> {
    return this.api.get('/admin/reports/purchases', params);
  }

  cashSummary(params: any): Observable<any> {
    return this.api.get('/admin/reports/cash', params);
  }

  stockPosAlerts(posId: number): Observable<any[]> {
    return this.api.get('/admin/reports/stock-pos', {
      point_of_sale_id: posId,
      below_min: 1
    });
  }

  stockDepotAlerts(depotId: number): Observable<any[]> {
    return this.api.get('/admin/reports/stock-depot', {
      depot_id: depotId,
      below_min: 1
    });
  }
}
