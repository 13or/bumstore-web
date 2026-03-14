export interface AuthUser {
  id?: number | string;
  name?: string;
  email?: string;
  phone?: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser | null;
  roles: string[];
  permissions: string[];
}

export interface LoginResponseData {
  access_token?: string;
  token?: string;
  user?: AuthUser;
  roles?: string[] | Array<{ name?: string }>;
  permissions?: string[] | Array<{ name?: string }>;
}

export interface ApiResponse<T> {
  timeStamp?: string;
  statusCode?: number;
  status?: string;
  message?: string;
  data: T;
}
