import { Injectable } from '@angular/core';
import { ApiHttpService } from './api-http.service';
import { Observable, tap } from 'rxjs';
import {CityModel} from '../models/city.model';

interface HttpResponse<T = any> {
  timeStamp: string;
  statusCode: number;
  status: string;
  message: string;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private tokenKey = 'bumstore_token';
  private roleUser = [];

  constructor(private api: ApiHttpService) {}

  register(form: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    city: CityModel;
    accountName: string;
    accountConfirmation: 'conf_phone' | 'conf_email';
    password: string;
    confirmPassword: string;
  }): Observable<HttpResponse<any>> {

    const { accountName, accountConfirmation, ...payload } = form;

    return this.api.post<HttpResponse<any>>(
      `/user/register/${accountName}/${accountConfirmation}`,
      payload
    );
  }


  // LOGIN
  login(form: { login: string; password: string; rememberMe?: boolean }):
    Observable<HttpResponse<{ access_token: string }>>
  {
    return this.api.post<HttpResponse<{ user: any, roles: any, permissions: any, access_token: string }>>('/auth/login', form)
      .pipe(
        tap(res => {
          const token = res.data?.['access_token'];
          if (typeof token === 'string') {
            localStorage.setItem(this.tokenKey, token);
            localStorage.setItem('roles', res.data?.['roles']);
            localStorage.setItem('permissions', res.data?.['permissions']);
            localStorage.setItem('user', JSON.stringify(res.data?.['user']));
          }

          if (form.rememberMe) {
            localStorage.setItem('bumstore_remember', form.login);
          } else {
            localStorage.removeItem('bumstore_remember');
          }
        })
      );
  }

  // ACTIVATE ACCOUNT
  activateByCode(contact: string, code: string): Observable<HttpResponse<any>> {
    const payload: any = { code };

    if (contact.includes('@')) {
      payload.email = contact;
    } else {
      payload.phone = contact;
    }

    return this.api.post<HttpResponse<any>>('/user/enable', payload);
  }

  get token(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  getUserRoles(): string | any[] {
    const roleUser = localStorage.getItem('roles') || '[]';
    const permissions = localStorage.getItem('permissions') || '[]';
    if (!roleUser) return [];

    try {
      return roleUser || permissions || [];
    } catch {
      return [];
    }
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
  }
}
