import {Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import {ApiHttpService} from '../../core/services/api-http.service';

@Injectable({ providedIn: 'root' })
export class DepotService {

  private baseUrl = '/admin/depots';

  constructor(private api: ApiHttpService) {}

  list(): Observable<any[]> {
    return this.api.get<any[]>(this.baseUrl);
  }

  create(data: any) {
    return this.api.post(this.baseUrl, data);
  }

  update(id: number, data: any) {
    return this.api.put(`${this.baseUrl}/${id}`, data);
  }

  delete(id: number) {
    return this.api.delete(`${this.baseUrl}/${id}`);
  }

  show(id: number): Observable<any> {
    return this.api.get(`${this.baseUrl}/${id}`);
  }
}
