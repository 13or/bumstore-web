import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from '../../core/services/api-http.service';

export interface UomCategory {
  id: number;
  name: string;
  code?: string;
  is_active?: boolean;
}

export interface Uom {
  id: number;
  name: string;
  symbol: string;
  category_id?: number;
  category?: UomCategory;
  factor?: number;
  factor_inv?: number;
  ratio?: number;
  uom_type?: 'reference' | 'bigger' | 'smaller' | string;
  is_reference?: boolean;
  is_active?: boolean;
}

export interface UomCategoryPayload {
  id?: number;
  name: string;
  code?: string;
  is_active?: boolean;
}

export interface UnitPayload {
  id?: number;
  name: string;
  symbol: string;
  category_id?: number | null;
  factor?: number | null;
  factor_inv?: number | null;
  ratio?: number | null;
  uom_type?: 'reference' | 'bigger' | 'smaller' | string;
  is_reference?: boolean;
  is_active?: boolean;
}

@Injectable({ providedIn: 'root' })
export class UnitService {
  private unitsBase = '/admin/units';
  private categoriesBase = '/admin/unit-categories';

  constructor(private api: ApiHttpService) {}

  list(): Observable<Uom[]> {
    return this.api.get<Uom[]>(this.unitsBase);
  }

  create(data: UnitPayload): Observable<Uom> {
    return this.api.post<Uom>(this.unitsBase, data);
  }

  update(id: number, data: Partial<UnitPayload>): Observable<Uom> {
    return this.api.put<Uom>(`${this.unitsBase}/${id}`, data);
  }

  delete(id: number): Observable<unknown> {
    return this.api.delete(`${this.unitsBase}/${id}`);
  }

  listCategories(): Observable<UomCategory[]> {
    return this.api.get<UomCategory[]>(this.categoriesBase);
  }

  createCategory(data: UomCategoryPayload): Observable<UomCategory> {
    return this.api.post<UomCategory>(this.categoriesBase, data);
  }

  updateCategory(id: number, data: Partial<UomCategoryPayload>): Observable<UomCategory> {
    return this.api.put<UomCategory>(`${this.categoriesBase}/${id}`, data);
  }

  deleteCategory(id: number): Observable<unknown> {
    return this.api.delete(`${this.categoriesBase}/${id}`);
  }
}
