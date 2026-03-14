import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { CityModel } from '../models/city.model';
import { ApiHttpService } from './api-http.service';
import {
  ApiResponse,
  AuthSession,
  LoginResponseData
} from '../models/auth-session.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly tokenKey = 'bumstore_token';
  private readonly rolesKey = 'roles';
  private readonly permissionsKey = 'permissions';
  private readonly userKey = 'user';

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
  }): Observable<ApiResponse<unknown>> {
    const { accountName, accountConfirmation, ...payload } = form;

    return this.api.post<ApiResponse<unknown>>(
      `/user/register/${accountName}/${accountConfirmation}`,
      payload
    );
  }

  login(form: { login: string; password: string; rememberMe?: boolean }): Observable<ApiResponse<LoginResponseData>> {
    return this.api.post<ApiResponse<LoginResponseData>>('/auth/login', form).pipe(
      tap((res) => {
        const session = this.extractSessionFromResponse(res);
        if (session) {
          this.persistSession(session);
        }

        if (form.rememberMe) {
          localStorage.setItem('bumstore_remember', form.login);
        } else {
          localStorage.removeItem('bumstore_remember');
        }
      })
    );
  }

  activateByCode(contact: string, code: string): Observable<ApiResponse<unknown>> {
    const payload: { code: string; email?: string; phone?: string } = { code };

    if (contact.includes('@')) {
      payload.email = contact;
    } else {
      payload.phone = contact;
    }

    return this.api.post<ApiResponse<unknown>>('/user/enable', payload);
  }

  get token(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  getUser(): Record<string, unknown> | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return null;
    }
  }

  getUserRoles(): string[] {
    return this.readArray(this.rolesKey);
  }

  getUserPermissions(): string[] {
    return this.readArray(this.permissionsKey);
  }

  hasRole(expected: string | string[]): boolean {
    const expectedRoles = Array.isArray(expected) ? expected : [expected];
    const currentRoles = this.getUserRoles();

    return expectedRoles.some((role) => currentRoles.includes(role));
  }

  hasPermission(expected: string | string[]): boolean {
    const expectedPermissions = Array.isArray(expected) ? expected : [expected];
    const currentPermissions = this.getUserPermissions();

    return expectedPermissions.some((permission) => currentPermissions.includes(permission));
  }

  getDefaultRouteByRole(): string {
    if (this.hasRole(['ROLE_ADMIN', 'ROLE_SYSADMIN'])) {
      return '/admin';
    }

    if (this.hasRole('ROLE_SELLER')) {
      return '/seller';
    }

    return '/';
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.rolesKey);
    localStorage.removeItem(this.permissionsKey);
    localStorage.removeItem(this.userKey);
  }

  private extractSessionFromResponse(response: ApiResponse<LoginResponseData>): AuthSession | null {
    const data = response?.data;
    if (!data) {
      return null;
    }

    const token = data.access_token || data.token;
    if (!token) {
      return null;
    }

    return {
      token,
      user: data.user ?? null,
      roles: this.normalizeNamedArray(data.roles),
      permissions: this.normalizeNamedArray(data.permissions)
    };
  }

  private persistSession(session: AuthSession): void {
    localStorage.setItem(this.tokenKey, session.token);
    localStorage.setItem(this.rolesKey, JSON.stringify(session.roles));
    localStorage.setItem(this.permissionsKey, JSON.stringify(session.permissions));
    localStorage.setItem(this.userKey, JSON.stringify(session.user));
  }

  private readArray(storageKey: string): string[] {
    const raw = localStorage.getItem(storageKey);
    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed
        .map((value) => (typeof value === 'string' ? value : null))
        .filter((value): value is string => value !== null);
    } catch {
      return [];
    }
  }

  private normalizeNamedArray(values: LoginResponseData['roles'] | LoginResponseData['permissions']): string[] {
    if (!values || !Array.isArray(values)) {
      return [];
    }

    return values
      .map((value) => {
        if (typeof value === 'string') {
          return value;
        }

        if (value && typeof value === 'object' && typeof value.name === 'string') {
          return value.name;
        }

        return null;
      })
      .filter((value): value is string => value !== null);
  }
}
