import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpParams,
  HttpResponse
} from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ApiHttpService {

  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /* ===================== HTTP CLASSIQUES ===================== */

  get<T = any>(url: string, params?: any): Observable<T> {
    let httpParams = new HttpParams();

    if (params) {
      Object.keys(params).forEach(key => {
        const v = params[key];
        if (v !== undefined && v !== null && v !== '') {
          httpParams = httpParams.set(key, v);
        }
      });
    }

    return this.http.get<T>(`${this.baseUrl}${url}`, {
      params: httpParams
    });
  }

  post<T = any>(url: string, body: any): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}${url}`, body);
  }

  patch<T = any>(url: string, body: any): Observable<T> {
    return this.http.patch<T>(`${this.baseUrl}${url}`, body);
  }

  put<T = any>(url: string, body: any): Observable<T> {
    return this.http.put<T>(`${this.baseUrl}${url}`, body);
  }

  delete<T = any>(url: string): Observable<T> {
    return this.http.delete<T>(`${this.baseUrl}${url}`);
  }

  /* ===================== MULTIPART ===================== */

  postMultipart<T = any>(url: string, formData: FormData): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}${url}`, formData);
  }

  putMultipart<T = any>(url: string, formData: FormData): Observable<T> {
    return this.http.put<T>(`${this.baseUrl}${url}`, formData);
  }

  /* ===================== DOWNLOAD (EXCEL / PDF) ===================== */

  /**
   * 🔽 Téléchargement de fichier (Excel, PDF, etc.)
   * Le backend doit renvoyer un fichier (response()->download / Excel / PDF)
   */

  download(
    url: string,
    params?: any,
    filename?: string
  ): Observable<Blob> {

    let httpParams = new HttpParams();

    if (params) {
      Object.keys(params).forEach(key => {
        const v = params[key];
        if (v !== undefined && v !== null && v !== '') {
          httpParams = httpParams.set(key, v);
        }
      });
    }

    return this.http.get(`${this.baseUrl}${url}`, {
      params: httpParams,
      observe: 'response',
      responseType: 'blob'
    }).pipe(

      tap((res: HttpResponse<Blob>) => {
        const blob = res.body;
        if (!blob) return;

        let finalName = filename || 'download';

        const contentDisposition =
          res.headers.get('content-disposition');

        if (contentDisposition) {
          const match = contentDisposition.match(/filename="?(.+)"?/);
          if (match?.[1]) {
            finalName = match[1];
          }
        }

        const urlBlob = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = urlBlob;
        a.download = finalName;
        a.click();
        window.URL.revokeObjectURL(urlBlob);
      }),

      // ✅ ICI la correction du type
      map((res: HttpResponse<Blob>) => res.body as Blob)
    );
  }
}
