import {Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import {ApiHttpService} from '../../core/services/api-http.service';

@Injectable({ providedIn: 'root' })
export class UserRoleService {

  private baseUrl = '/admin/users';

  constructor(private api: ApiHttpService) {}

  updateRoles(userId: number, roles: string[]) {
    return this.api.put(`${this.baseUrl}/${userId}/roles`, { roles });
  }

  roles(userId: number) {
    return this.api.get(`${this.baseUrl}/${userId}/roles`);
  }

  updatePermissions(userId: number, permissions: string[]) {
    return this.api.put(`${this.baseUrl}/${userId}/permissions`, { permissions });
  }

  resetPassword(userId: number, payload: any) {
    return this.api.put(`${this.baseUrl}/${userId}/reset-password`, payload);
  }
}
