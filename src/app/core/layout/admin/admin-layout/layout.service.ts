import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {ApiHttpService} from '../../../services/api-http.service';

@Injectable({ providedIn: 'root' })
export class LayoutService {

  constructor(private api: ApiHttpService) {}

  /** Entreprise (PUBLIC) */
  getCompany(): Observable<any> {
    return this.api.get('/company');
  }

  /** Utilisateur connecté */
  getMe(): Observable<any> {
    return this.api.get('/auth/me');
  }
}
