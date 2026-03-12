import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { take } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  loading = false;
  error: string | null = null;

  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      login: ['', Validators.required],
      password: ['', Validators.required],
      rememberMe: [false]
    });
  }

  ngOnInit(): void {
    const saved = localStorage.getItem('bumstore_remember');
    if (saved) {
      this.form.patchValue({
        login: saved,
        rememberMe: true
      });
    }
  }

  submit(): void {
    if (this.form.invalid || this.loading) return;

    this.loading = true;
    this.error = null;

    this.auth.login(this.form.value as any)
      .pipe(take(1)) // 🔒 une seule réponse attendue
      .subscribe({
        next: (res: any) => {

          // 🔥 CAS ERREUR MÉTIER (HTTP 200 mais login KO)
          if (!res || res.message === 'Identifiants incorrects' || res.errors) {
            this.loading = false;

            this.error =
              res?.message ||
              res?.errors?.login?.[0] ||
              'Identifiants incorrects';
            this.loading = false;

            return; // ⛔ stop ici
          }

          // ✅ LOGIN OK
          this.loading = false;

          const roles = this.auth.getUserRoles();

          if (roles.includes('ROLE_ADMIN') || roles.includes('ROLE_SYSADMIN')) {
            this.router.navigate(['/admin']);
          } else if (roles.includes('ROLE_SELLER')) {
            this.router.navigate(['/seller']);
          } else {
            this.router.navigate(['/']);
          }

          // Remember login
          if (this.form.value.rememberMe) {
            localStorage.setItem('bumstore_remember', this.form.value.login);
          } else {
            localStorage.removeItem('bumstore_remember');
          }
        },

        error: (err) => {
          // ❌ Erreur HTTP réelle (500, 401, etc.)
          this.loading = false;

          this.error =
            err?.error?.message ||
            err?.error?.data ||
            'Erreur serveur';
        }
      });
  }
}
