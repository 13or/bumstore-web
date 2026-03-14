import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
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
    if (this.form.invalid || this.loading) {
      return;
    }

    this.loading = true;
    this.error = null;

    this.auth.login(this.form.value as { login: string; password: string; rememberMe?: boolean })
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (!res || res.message === 'Identifiants incorrects') {
            this.error = res?.message || 'Identifiants incorrects';
            this.loading = false;
            return;
          }

          this.loading = false;
          this.router.navigate([this.auth.getDefaultRouteByRole()]);
        },
        error: (err) => {
          this.loading = false;
          this.error = err?.error?.message || err?.error?.data || 'Erreur serveur';
        }
      });
  }
}
