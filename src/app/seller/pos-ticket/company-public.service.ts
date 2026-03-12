import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from '../../core/services/api-http.service';

@Injectable({ providedIn: 'root' })
export class CompanyPublicService {
  private baseUrl = '/company';

  constructor(private api: ApiHttpService) {}

  get(): Observable<any> {
    return this.api.get<any>(this.baseUrl);
  }
}
