import { Injectable } from '@angular/core';
import { catchError, Observable } from 'rxjs';
import { ApiHttpService } from '../../core/services/api-http.service';

export interface CompanyPayload {
  name: string;
  legal_name?: string;
  slogan?: string;
  description?: string;

  address?: string;
  city?: string;
  country?: string;

  bank_account?: string;
  idnat?: string;
  rccm?: string;
  tax_number?: string;

  phone?: string;
  whatsapp?: string;
  email?: string;

  facebook_url?: string;
  instagram_url?: string;
  tiktok_url?: string;
  x_url?: string;
  youtube_url?: string;
  website_url?: string;

  currency_code?: string;
  timezone?: string;
  sku_prefix?: string;

  logo?: File;
}

@Injectable({ providedIn: 'root' })
export class CompanyService {
  private readonly base = '/admin/company';

  constructor(private api: ApiHttpService) {}

  get(): Observable<any> {
    return this.api.get<any>(this.base);
  }

  save(data: CompanyPayload): Observable<any> {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      if (value === null || value === undefined || value === '') {
        return;
      }

      if (typeof value === 'boolean') {
        formData.append(key, value ? '1' : '0');
        return;
      }

      formData.append(key, value as any);
    });

    return this.api.putMultipart(this.base, formData).pipe(
      catchError(() => this.api.postMultipart(this.base, formData))
    );
  }

  deleteLogo(): Observable<any> {
    return this.api.delete<any>(`${this.base}/logo`);
  }
}
