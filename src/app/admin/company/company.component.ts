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
      legal_name: [''],
      slogan: [''],
      description: [''],

      address: [''],
      city: [''],
      country: [''],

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

      currency_code: [''],
      timezone: [''],
      sku_prefix: ['']
    });

    this.loadCompany();
  }

  private normalizeCompanyResponse(res: any): any {
    return (
      res?.data?.company ||
      res?.data ||
      res?.company ||
      res ||
      null
    );
  }

  loadCompany(): void {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    this.companyService.get().subscribe({
      next: (res) => {
        this.company = this.normalizeCompanyResponse(res);

        if (this.company) {
          this.form.patchValue({
            name: this.company.name ?? '',
            legal_name: this.company.legal_name ?? '',
            slogan: this.company.slogan ?? '',
            description: this.company.description ?? '',

            address: this.company.address ?? '',
            city: this.company.city ?? '',
            country: this.company.country ?? '',

            bank_account: this.company.bank_account ?? '',
            idnat: this.company.idnat ?? '',
            rccm: this.company.rccm ?? '',
            tax_number: this.company.tax_number ?? '',

            phone: this.company.phone ?? '',
            whatsapp: this.company.whatsapp ?? '',
            email: this.company.email ?? '',

            facebook_url: this.company.facebook_url ?? '',
            instagram_url: this.company.instagram_url ?? '',
            tiktok_url: this.company.tiktok_url ?? '',
            x_url: this.company.x_url ?? '',
            youtube_url: this.company.youtube_url ?? '',
            website_url: this.company.website_url ?? '',

            currency_code: this.company.currency_code ?? '',
            timezone: this.company.timezone ?? '',
            sku_prefix: this.company.sku_prefix ?? ''
          });

          this.logoPreview = this.company.logo_url || this.company.logo || undefined;
        }

        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.error = err?.error?.message || 'Erreur lors du chargement des informations entreprise.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  onLogoChange(event: Event): void {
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

  removeLogo(): void {
    this.companyService.deleteLogo().subscribe({
      next: () => {
        this.logoPreview = undefined;
        this.logoFile = undefined;
        this.toast.success('Logo supprimé');
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.toast.error(err?.error?.message || 'Suppression du logo impossible');
      }
    });
  }

  submit(): void {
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
      error: (err) => {
        this.loading = false;
        this.toast.error(err?.error?.message || 'Erreur lors de la sauvegarde entreprise.');
        this.cdr.markForCheck();
      }
    });
  }
}
