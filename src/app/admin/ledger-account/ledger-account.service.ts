import { Injectable } from '@angular/core';
import { ApiHttpService } from '../../core/services/api-http.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LedgerAccountService {

  private baseUrl = '/admin/ledger-accounts';

  constructor(private api: ApiHttpService) {}

  list(): Observable<any[]> {
    return this.api.get<any[]>(this.baseUrl);
  }

  create(payload: any): Observable<any> {
    return this.api.post(this.baseUrl, payload);
  }

  update(id: number, payload: any): Observable<any> {
    return this.api.put(`${this.baseUrl}/${id}`, payload);
  }
}
