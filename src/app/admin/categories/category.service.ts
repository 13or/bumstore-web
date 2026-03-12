import { Injectable } from '@angular/core';
import { ApiHttpService } from '../../core/services/api-http.service';
import { Observable } from 'rxjs';

export interface Category {
  id: number;
  name: string;
  slug?: string;
  parent_id?: number | null;
  is_active: boolean;
  children?: Category[];
}


@Injectable({ providedIn: 'root' })
export class CategoryService {

  private base = '/admin/categories';
  constructor(private api: ApiHttpService) {}

  getAll(): Observable<Category[]> {
    return this.api.get<Category[]>(this.base);
  }

  getOne(id: number): Observable<Category> {
    return this.api.get<Category>(`${this.base}/${id}`);
  }

  create(data: Category): Observable<Category> {
    return this.api.post<Category>(this.base, data);
  }

  update(id: number, data: Partial<Category>): Observable<Category> {
    return this.api.put<Category>(`${this.base}/${id}`, data);
  }

  delete(id: number): Observable<any> {
    return this.api.delete(`${this.base}/${id}`);
  }
}
