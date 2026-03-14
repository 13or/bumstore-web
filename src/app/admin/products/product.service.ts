import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from '../../core/services/api-http.service';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly base = '/admin/products';

  constructor(private api: ApiHttpService) {}

  list(params?: Record<string, unknown>): Observable<any> {
    return this.api.get<any>(this.base, params);
  }

  show(id: number): Observable<any> {
    return this.api.get<any>(`${this.base}/${id}`);
  }

  create(payload: any, imageFile?: File | null): Observable<any> {
    const fd = this.toFormData(payload, imageFile);
    return this.api.post<any>(this.base, fd);
  }

  update(id: number, payload: any, imageFile?: File | null): Observable<any> {
    const fd = this.toFormData(payload, imageFile);
    fd.append('_method', 'PUT');
    return this.api.post<any>(`${this.base}/${id}`, fd);
  }

  delete(id: number): Observable<any> {
    return this.api.delete<any>(`${this.base}/${id}`);
  }

  importExcel(file: File): Observable<any> {
    const fd = new FormData();
    fd.append('file', file);
    return this.api.post<any>(`${this.base}/import`, fd);
  }

  downloadImportTemplate(): Observable<Blob> {
    return this.api.download(`${this.base}/import-template`, undefined, 'products-import-template.xlsx');
  }

  generateSku(): Observable<any> {
    return this.api.get<any>(`${this.base}/generate-sku`);
  }

  private toFormData(payload: any, imageFile?: File | null): FormData {
    const fd = new FormData();

    Object.keys(payload || {}).forEach((k) => {
      const v = payload[k];

      if (v === undefined || v === null || v === '') {
        return;
      }

      if (typeof v === 'boolean') {
        fd.append(k, v ? '1' : '0');
        return;
      }

      if (typeof v === 'number') {
        fd.append(k, String(v));
        return;
      }

      if (typeof v === 'object') {
        fd.append(k, JSON.stringify(v));
        return;
      }

      fd.append(k, String(v));
    });

    if (imageFile) {
      fd.append('image', imageFile);
    }

    return fd;
  }
}
