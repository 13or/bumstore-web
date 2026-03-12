import {Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import {ApiHttpService} from '../../core/services/api-http.service';

@Injectable({ providedIn: 'root' })
export class RoleService {

  private base = '/admin';

  constructor(private api: ApiHttpService) {}

  roles(): Observable<any[]> {
    return this.api.get<any[]>(`${this.base}/roles`);
  }

  permissions(): Observable<any[]> {
    return this.api.get<any[]>(`${this.base}/permissions`);
  }

  create(data: any) {
    return this.api.post(`${this.base}/roles`, data);
  }

  update(id: number, data: any) {
    return this.api.put(`${this.base}/roles/${id}`, data);
  }

  delete(id: number) {
    return this.api.delete(`${this.base}/roles/${id}`);
  }
}
