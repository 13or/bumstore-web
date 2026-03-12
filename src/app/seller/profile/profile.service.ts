import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from '../../core/services/api-http.service';

@Injectable({ providedIn: 'root' })
export class ProfileService {

  constructor(private api: ApiHttpService) {}

  me(): Observable<any> {
    return this.api.get('/auth/me');
  }
}
