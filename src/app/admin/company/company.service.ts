import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from '../../core/services/api-http.service';

export interface CompanyPayload {
  name: string;
  address?: string;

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

  logo?: File;
}

@Injectable({ providedIn: 'root' })
export class CompanyService {

  private base = '/admin/company';

  constructor(private api: ApiHttpService) {}

  /** 📄 Infos entreprise */
  get(): Observable<any> {
    return this.api.get(this.base);
  }

  /** 💾 Création / Mise à jour (upsert) */
  save(data: CompanyPayload): Observable<any> {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        formData.append(key, value as any);
      }
    });

    return this.api.postMultipart(`${this.base}`, formData);
  }

  /** 🗑️ Supprimer le logo */
  deleteLogo(): Observable<any> {
    return this.api.delete(`${this.base}/logo`);
  }
}
