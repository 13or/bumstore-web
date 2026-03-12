import { Injectable } from '@angular/core';
import { ApiHttpService } from '../../core/services/api-http.service';

@Injectable({ providedIn: 'root' })
export class ReportsService {

  constructor(private api: ApiHttpService) {}

  sales(params: any) {
    return this.api.get('/admin/reports/sales', params);
  }

  purchases(params: any) {
    return this.api.get('/admin/reports/purchases', params);
  }

  cash(params: any) {
    return this.api.get('/admin/reports/cash', params);
  }

  stockDepot(params: any) {
    return this.api.get('/admin/reports/stock-depot', params);
  }

  stockPos(params: any) {
    return this.api.get('/admin/reports/stock-pos', params);
  }
}
