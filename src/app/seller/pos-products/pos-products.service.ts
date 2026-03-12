import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from '../../core/services/api-http.service';

@Injectable({ providedIn: 'root' })
export class PosProductsService {

  private baseUrl = '/seller/pos';

  constructor(private api: ApiHttpService) {}

  getProducts(): Observable<any> {
    return this.api.get(`${this.baseUrl}/products`);
  }
}
