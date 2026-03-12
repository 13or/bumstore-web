import {Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import {ApiHttpService} from '../../core/services/api-http.service';
@Injectable({ providedIn: 'root' })
export class StockMovementService {

  private base = '/admin/stock-movements';

  constructor(private api: ApiHttpService) {}

  list(): Observable<any> {
    return this.api.get(this.base);
  }

  create(data: any) {
    return this.api.post(this.base, data);
  }

  update(id: number, data: any) {
    return this.api.put(`${this.base}/${id}`, data);
  }

  delete(id: number) {
    return this.api.delete(`${this.base}/${id}`);
  }
}
