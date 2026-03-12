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

import { CurrencyService } from './currency.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';
import {RouterLink} from '@angular/router';

@Component({
  selector: 'app-currencies',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './currencies.component.html',
  styleUrls: ['./currencies.component.scss']
})
export class CurrenciesComponent implements OnInit, AfterViewInit {

  form!: FormGroup;

  currencies: any[] = [];
  pageCurrencies: any[] = [];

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
    private currenciesService: CurrencyService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  /* ================= INIT ================= */

  ngOnInit(): void {
    this.form = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      symbol: [''],
      rounding_precision: [2, Validators.required],
      conversion_fee_percent: [0],
      is_default: [false],
      is_active: [true]
    });

    this.loadCurrencies();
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
    this.safeUpdate(() => {
      this.loading = true;
      this.error = undefined;
    });

    this.currenciesService.list().subscribe({
      next: (res: any[]) => {
        this.safeUpdate(() => {
          this.currencies = Array.isArray(res) ? res : [];
          this.applyFiltersAndPagination();
          this.loading = false;
        });
      },
      error: () => {
        this.safeUpdate(() => {
          this.loading = false;
          this.error = 'Erreur lors du chargement des devises';
        });
      }
    });
  }

  /* ================= FILTER / PAGINATION ================= */

  applyFiltersAndPagination() {
    let filtered = [...this.currencies];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(c =>
        c.code?.toLowerCase().includes(t) ||
        c.name?.toLowerCase().includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    this.currentPage = Math.min(this.currentPage, this.totalPages);

    const start = (this.currentPage - 1) * this.pageSize;
    this.pageCurrencies = filtered.slice(start, start + this.pageSize);
  }

  onSearchChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.safeUpdate(() => {
      this.searchTerm = value;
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
      this.form.reset({
        rounding_precision: 2,
        conversion_fee_percent: 0,
        is_default: false,
        is_active: true
      });
      this.form.get('code')?.enable();
      this.modalOpen = true;
    });
  }

  openEditModal(c: any) {
    this.safeUpdate(() => {
      this.editing = c;
      this.form.patchValue({
        code: c.code,
        name: c.name,
        symbol: c.symbol,
        rounding_precision: c.rounding_precision,
        conversion_fee_percent: c.conversion_fee_percent,
        is_default: c.is_default,
        is_active: c.is_active
      });
      this.form.get('code')?.disable(); // code non modifiable
      this.modalOpen = true;
    });
  }

  closeModal() {
    this.safeUpdate(() => {
      this.modalOpen = false;
      this.editing = null;
      this.form.reset();
      this.form.get('code')?.enable();
    });
  }

  /* ================= CRUD ================= */

  submit() {
    if (this.form.invalid) return;

    const value = this.form.getRawValue();
    this.safeUpdate(() => (this.loading = true));

    const req$ = this.editing
      ? this.currenciesService.update(this.editing.id, value)
      : this.currenciesService.create(value);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(
          this.editing ? 'Devise mise à jour' : 'Devise créée'
        );
        this.closeModal();
        this.loadCurrencies();
      },
      error: (err) => {
        this.safeUpdate(() => (this.loading = false));
        this.toast.showError(
          err?.error?.message || 'Erreur lors de la sauvegarde'
        );
      }
    });
  }

  onToggleActive(c: any) {
    this.currenciesService.update(c.id, { is_active: c.is_active }).subscribe();
  }

  setDefault(c: any) {
    if (c.is_default) return;
    this.currenciesService.update(c.id, { is_default: true }).subscribe(() => {
      this.loadCurrencies();
    });
  }

  async deleteCurrency(c: any) {
    const ok = await this.confirm.confirm(
      `Supprimer la devise "${c.code}" ?`
    );
    if (!ok) return;

    this.currenciesService.delete(c.id).subscribe({
      error: (err) => {
        this.toast.showError(err?.error?.message);
      }
    });
  }
}
