// src/app/core/models/auth.model.ts
export interface RegisterForm {
  firstName: string;
  lastName: string;
  phone: string;       // +243...
  email?: string;
  password: string;
  confirmPassword: string;
  city_id: number;
  accountName: string;         // de la BDD (consumer/producteur)
  accountConfirmation: 'PHONE' | 'EMAIL';
}

export interface LoginForm {
  username: string;  // email ou phone
  password: string;
  rememberMe: boolean;
}
