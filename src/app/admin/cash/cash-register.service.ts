import { Injectable } from '@angular/core';
import { ApiHttpService } from '../../core/services/api-http.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CashRegisterService {

  private baseUrl = '/admin/cash-registers';

  constructor(private api: ApiHttpService) {}

  list(): Observable<any[]> {
    return this.api.get<any[]>(this.baseUrl);
  }

  get(id: number): Observable<any> {
    return this.api.get<any>(`${this.baseUrl}/${id}`);
  }

  create(payload: any): Observable<any> {
    return this.api.post<any>(this.baseUrl, payload);
  }

  update(id: number, payload: any): Observable<any> {
    return this.api.put<any>(`${this.baseUrl}/${id}`, payload);
  }

  createTransaction(id: number, payload: any): Observable<any> {
    return this.api.post<any>(`${this.baseUrl}/${id}/transactions`, payload);
  }
}
