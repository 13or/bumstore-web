import { Injectable } from '@angular/core';
import { ApiHttpService } from '../../core/services/api-http.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class JournalAccountingService {

  private baseUrl = '/admin/journal';

  constructor(private api: ApiHttpService) {}

  list(params: any): Observable<any> {
    return this.api.get(this.baseUrl,  params);
  }

  exportExcel(params: any) {
    return this.api.download(`${this.baseUrl}/export/excel`, params, 'journal.xlsx');
  }

  exportPdf(params: any) {
    return this.api.download(`${this.baseUrl}/export/pdf`, params,'journal.pdf');
  }

  /* ================= FILTER SOURCES ================= */

  currencies(): Observable<any[]> {
    return this.api.get('/admin/currencies');
  }

  ledgerAccounts(): Observable<any[]> {
    return this.api.get('/admin/ledger-accounts');
  }

  pointsOfSale(): Observable<any[]> {
    return this.api.get('/admin/points-of-sale');
  }
}
