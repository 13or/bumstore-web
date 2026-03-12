import { Injectable } from '@angular/core';
import { ApiHttpService } from '../../core/services/api-http.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ReportsRefsService {

  constructor(private api: ApiHttpService) {}

  pointOfSales(): Observable<any[]> {
    return this.api.get('/admin/points-of-sale');
  }

  currencies(): Observable<any[]> {
    return this.api.get('/admin/currencies');
  }

  sellers(): Observable<any[]> {
    return this.api.get('/admin/users', { role: 'SELLER' });
  }

  depots(): Observable<any[]> {
    return this.api.get('/admin/depots');
  }

  cashRegisters(): Observable<any[]> {
    return this.api.get('/admin/cash-registers');
  }

  suppliers(): Observable<any[]> {
    return this.api.get('/admin/suppliers');
  }
}
