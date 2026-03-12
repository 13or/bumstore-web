import {
  Component,
  OnInit,
  ChangeDetectorRef,
  AfterViewInit
} from '@angular/core';
import {
  FormBuilder,
  Validators,
  FormGroup,
  ReactiveFormsModule
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent implements OnInit, AfterViewInit {

  form!: FormGroup;

  loading = false;
  error?: string;
  success?: string;

  private viewReady = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group(
      {
        code: ['', [Validators.required, Validators.minLength(4)]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', Validators.required]
      },
      {
        validators: (fg: FormGroup) =>
          fg.get('password')?.value === fg.get('confirmPassword')?.value
            ? null
            : { mismatch: true }
      }
    );
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.cdr.detectChanges();
  }

  /** Anti-NG0100 update */
  private safeUpdate(fn: () => void) {
    if (this.viewReady) {
      fn();
      this.cdr.detectChanges();
    } else {
      setTimeout(() => {
        fn();
        this.cdr.detectChanges();
      });
    }
  }

  submit() {
    if (this.form.invalid) return;

    const { code, password } = this.form.value;

    this.safeUpdate(() => {
      this.loading = true;
      this.error = undefined;
      this.success = undefined;
    });

    // ❗ À remplacer par ton vrai endpoint de réinitialisation !
    this.auth.activateByCode("password-reset", code)
      .subscribe({
        next: () => {
          this.safeUpdate(() => {
            this.loading = false;
            this.success = "Mot de passe réinitialisé avec succès !";

            setTimeout(() => this.router.navigate(['/auth/login']), 1200);
          });
        },
        error: (err) => {
          this.safeUpdate(() => {
            this.loading = false;
            this.error = err.error?.message || "Code invalide.";
          });
        }
      });
  }
}
