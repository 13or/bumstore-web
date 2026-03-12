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
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent implements OnInit, AfterViewInit {

  form!: FormGroup;

  loading = false;
  error?: string;
  success?: string;

  private viewReady = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      contact: ['', Validators.required]
    });
  }

  ngAfterViewInit() {
    this.viewReady = true;
    this.cdr.detectChanges();
  }

  /** empêche tous les NG0100 */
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

    this.safeUpdate(() => {
      this.loading = true;
      this.error = undefined;
      this.success = undefined;
    });

    const contact = this.form.value.contact;

    // Ton backend peut avoir un endpoint comme :
    // /user/reset/request
    // ou /user/forgot-password
    // 👉 Je mets un placeholder à remplacer :

    this.auth.activateByCode(contact, "000000") // ❗ À remplacer par ton endpoint réel
      .subscribe({
        next: () => {
          this.safeUpdate(() => {
            this.loading = false;
            this.success = "Un code de réinitialisation vous a été envoyé.";
          });
        },
        error: (err) => {
          this.safeUpdate(() => {
            this.loading = false;
            this.error = err.error?.message || "Impossible d'envoyer le code.";
          });
        }
      });
  }
}
