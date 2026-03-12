import {Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import {ApiHttpService} from '../../core/services/api-http.service';

export interface MotifPayload {
  id?:number;
  domain: string;
  type: string;
  name: string;
  is_active?: boolean;
}

@Injectable({ providedIn: 'root' })
export class MotifService {

  private base = '/admin/motifs';

  constructor(private api: ApiHttpService) {}

  /**
   * 📦 Liste des unités
   */
  list(): Observable<any[]> {
    return this.api.get(this.base);
  }

  /**
   * ➕ Créer une unité
   */
  create(data: MotifPayload): Observable<any> {
    return this.api.post(this.base, data);
  }

  /**
   * ✏️ Mettre à jour une unité
   */
  update(id: number, data: Partial<MotifPayload>): Observable<any> {
    return this.api.put(`${this.base}/${id}`, data);
  }

  /**
   * 🗑️ Supprimer une unité
   */
  delete(id: number): Observable<any> {
    return this.api.delete(`${this.base}/${id}`);
  }
}
