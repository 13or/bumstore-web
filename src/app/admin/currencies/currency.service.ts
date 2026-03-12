import {Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import {ApiHttpService} from '../../core/services/api-http.service';
@Injectable({ providedIn: 'root' })
export class CurrencyService {

  private baseUrl = '/admin/currencies';

  constructor(private api: ApiHttpService) {}

  list(): Observable<any[]> {
    return this.api.get<any[]>(this.baseUrl);
  }

  create(payload: any): Observable<any> {
    return this.api.post<any>(this.baseUrl, payload);
  }

  update(id: number, payload: any): Observable<any> {
    return this.api.put<any>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<any> {
    return this.api.delete<any>(`${this.baseUrl}/${id}`);
  }
}
