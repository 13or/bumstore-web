import {Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import {ApiHttpService} from '../../core/services/api-http.service';
@Injectable({ providedIn: 'root' })
export class ProductService {

  private base = '/admin/products';

  constructor(private api: ApiHttpService) {}


  list(): Observable<any> {
    return this.api.get<any>(this.base);
  }

  show(id: number): Observable<any> {
    return this.api.get<any>(`${this.base}/${id}`);
  }

  create(payload: any, imageFile?: File | null): Observable<any> {
    const fd = this.toFormData(payload, imageFile);
    return this.api.post<any>(this.base, fd);
  }

  importExcel(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    return this.api.post<any>(`${this.base}/import`, fd);
  }

  update(id: number, payload: any, imageFile?: File | null): Observable<any> {
    // Compatible “multipart + PUT” via method override
    const fd = this.toFormData(payload, imageFile);
    fd.append('_method', 'PUT');
    return this.api.post<any>(`${this.base}/${id}`, fd);
  }

  delete(id: number): Observable<any> {
    return this.api.delete<any>(`${this.base}/${id}`);
  }

  private toFormData(payload: any, imageFile?: File | null): FormData {
    const fd = new FormData();

    Object.keys(payload || {}).forEach((k) => {
      const v = payload[k];

      // ne rien envoyer
      if (v === undefined || v === null) return;

      // ✅ bool => 1/0 (Laravel boolean OK)
      if (typeof v === 'boolean') {
        fd.append(k, v ? '1' : '0');
        return;
      }

      // ✅ number => string
      if (typeof v === 'number') {
        fd.append(k, String(v));
        return;
      }

      // ✅ array / object => JSON (utile si tu en as)
      if (typeof v === 'object') {
        fd.append(k, JSON.stringify(v));
        return;
      }

      // ✅ string / autres
      fd.append(k, String(v));
    });

    if (imageFile) fd.append('image', imageFile);
    return fd;
  }


}
