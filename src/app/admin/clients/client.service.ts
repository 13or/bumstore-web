import {Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import {ApiHttpService} from '../../core/services/api-http.service';

export interface ClientPayload {
  id?:number;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  is_active?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ClientService {

  private base = '/admin/clients';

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
  create(data: ClientPayload): Observable<any> {
    return this.api.post(this.base, data);
  }

  /**
   * ✏️ Mettre à jour une unité
   */
  update(id: number, data: Partial<ClientPayload>): Observable<any> {
    return this.api.put(`${this.base}/${id}`, data);
  }

  /**
   * 🗑️ Supprimer une unité
   */
  delete(id: number): Observable<any> {
    return this.api.delete(`${this.base}/${id}`);
  }
}
