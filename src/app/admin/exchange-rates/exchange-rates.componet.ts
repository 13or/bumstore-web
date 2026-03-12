import {
  Component,
  OnInit,
  AfterViewInit,
  ChangeDetectorRef,
  ElementRef,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule
} from '@angular/forms';

import { ExchangeRateService } from './exchange-rate.service';
import { CurrencyService } from '../currencies/currency.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';

@Component({
  selector: 'app-exchange-rates',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './exchange-rates.component.html',
  styleUrls: ['./exchange-rates.component.scss']
})
export class ExchangeRatesComponent implements OnInit, AfterViewInit {

  form!: FormGroup;

  rates: any[] = [];
  pageRates: any[] = [];

  currencies: any[] = [];

  searchTerm = '';
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;

  modalOpen = false;
  editing: any = null;

  loading = false;
  error?: string;

  private viewReady = false;

  @ViewChild('modalCard') modalCard?: ElementRef<HTMLDivElement>;

  constructor(
    private fb: FormBuilder,
    private ratesService: ExchangeRateService,
    private currencyService: CurrencyService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      from_currency_id: [null, Validators.required],
      to_currency_id: [null, Validators.required],
      rate: [1, [Validators.required, Validators.min(0.000001)]],
      rate_date: ['', Validators.required],
    });

    this.loadCurrencies();
    this.loadRates();
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
  }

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

  /* ================= DATA ================= */

  loadCurrencies() {
    this.currencyService.list().subscribe(res => {
      this.currencies = Array.isArray(res) ? res : [];
    });
  }

  loadRates() {
    this.safeUpdate(() => {
      this.loading = true;
      this.error = undefined;
    });

    this.ratesService.list().subscribe({
      next: (res) => {
        this.safeUpdate(() => {
          this.rates = res || [];
          this.applyFiltersAndPagination();
          this.loading = false;
        });
      },
      error: () => {
        this.safeUpdate(() => {
          this.loading = false;
          this.error = 'Erreur lors du chargement des taux';
        });
      }
    });
  }

  /* ================= FILTER / PAGINATION ================= */

  applyFiltersAndPagination() {
    let filtered = [...this.rates];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(r =>
        r.from_currency?.code?.toLowerCase().includes(t) ||
        r.to_currency?.code?.toLowerCase().includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;

    const start = (this.currentPage - 1) * this.pageSize;
    this.pageRates = filtered.slice(start, start + this.pageSize);
  }

  onSearchChange(event: Event) {
    this.safeUpdate(() => {
      this.searchTerm = (event.target as HTMLInputElement).value;
      this.currentPage = 1;
      this.applyFiltersAndPagination();
    });
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.safeUpdate(() => {
      this.currentPage = page;
      this.applyFiltersAndPagination();
    });
  }

  /* ================= MODAL ================= */

  openCreateModal() {
    this.safeUpdate(() => {
      this.editing = null;
      this.form.reset({ rate: 1 });
      this.modalOpen = true;
    });
  }

  openEditModal(r: any) {
    this.safeUpdate(() => {
      this.editing = r;
      this.form.patchValue({
        rate: r.rate,
        rate_date: r.rate_date,
      });
      this.modalOpen = true;
    });
  }

  closeModal() {
    this.safeUpdate(() => {
      this.modalOpen = false;
      this.editing = null;
      this.form.reset();
    });
  }

  /* ================= CRUD ================= */

  submit() {
    if (this.form.invalid) return;

    this.safeUpdate(() => (this.loading = true));

    const req$ = this.editing
      ? this.ratesService.update(this.editing.id, this.form.value)
      : this.ratesService.create(this.form.value);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(
          this.editing ? 'Taux mis à jour' : 'Taux ajouté'
        );
        this.closeModal();
        this.loadRates();
      },
      error: () => {
        this.loading = false;
        this.toast.showError('Erreur lors de la sauvegarde');
      }
    });
  }

  async deleteRate(r: any) {
    const ok = await this.confirm.confirm(
      `Supprimer le taux ${r.from_currency.code} → ${r.to_currency.code} ?`
    );
    if (!ok) return;

    this.ratesService.delete(r.id).subscribe(() => {
      this.toast.showSuccess('Taux supprimé');
      this.loadRates();
    });
  }
}
