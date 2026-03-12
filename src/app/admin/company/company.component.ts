import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { FormsModule } from '@angular/forms';

import { CompanyService } from './company.service';
import { ToastService } from '../../shared/toast/toast.service';

@Component({
  selector: 'app-company',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './company.component.html',
  styleUrls: ['./company.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CompanyComponent implements OnInit {

  form!: FormGroup;
  company: any = null;

  loading = false;
  error?: string;

  logoPreview?: string;
  logoFile?: File | null;


  constructor(
    private fb: FormBuilder,
    private companyService: CompanyService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      address: [''],

      bank_account: [''],
      idnat: [''],
      rccm: [''],
      tax_number: [''],

      phone: [''],
      whatsapp: [''],
      email: ['', Validators.email],

      facebook_url: [''],
      instagram_url: [''],
      tiktok_url: [''],
      x_url: [''],
      youtube_url: [''],
      website_url: [''],
    });

    this.loadCompany();
  }

  /* ===================== DATA ===================== */

  loadCompany() {
    this.loading = true;
    this.cdr.markForCheck();

    this.companyService.get().subscribe({
      next: (res) => {
        this.company = res?.data ?? null;

        if (this.company) {
          this.form.patchValue(this.company);
          this.logoPreview = this.company.logo_url;
        }

        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = 'Erreur lors du chargement';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  /* ===================== LOGO ===================== */

  onLogoChange(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    this.logoFile = file;

    const reader = new FileReader();
    reader.onload = () => {
      this.logoPreview = reader.result as string;
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(file);
  }

  removeLogo() {
    this.companyService.deleteLogo().subscribe(() => {
      this.logoPreview = undefined;
      this.logoFile = undefined;
      this.toast.success('Logo supprimé');
      this.cdr.markForCheck();
    });
  }

  /* ===================== SAVE ===================== */

  submit() {
    if (this.form.invalid) return;

    this.loading = true;
    this.cdr.markForCheck();

    const payload = {
      ...this.form.value,
      ...(this.logoFile ? { logo: this.logoFile } : {})
    };

    this.companyService.save(payload).subscribe({
      next: () => {
        this.toast.success('Entreprise mise à jour');
        this.loading = false;
        this.loadCompany();
      },
      error: () => {
        this.loading = false;
        this.toast.error('Erreur lors de la sauvegarde');
        this.cdr.markForCheck();
      }
    });
  }
}
