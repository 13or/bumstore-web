import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
  FormArray
} from '@angular/forms';

import { PurchaseService } from './purchase.service';
import { SupplierService } from '../suppliers/supplier.service';
import { CurrencyService } from '../currencies/currency.service';
import { ProductService } from '../products/product.service';
import { UnitService } from '../uom/uom.service';

import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';
import {DepotService} from '../depot/depot.service';

@Component({
  selector: 'app-purchases',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './purchase.component.html',
  styleUrls: ['./purchase.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PurchaseComponent implements OnInit {

  form!: FormGroup;

  purchases: any[] = [];
  pagePurchases: any[] = [];

  suppliers: any[] = [];
  depots: any[] = [];
  currencies: any[] = [];
  products: any[] = [];
  units: any[] = [];

  loading = false;
  modalOpen = false;

  searchTerm = '';
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;

  constructor(
    private fb: FormBuilder,
    private purchaseService: PurchaseService,
    private supplierService: SupplierService,
    private depotService: DepotService,
    private currencyService: CurrencyService,
    private productService: ProductService,
    private unitService: UnitService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      supplier_id: [null, Validators.required],
      depot_id: [null, Validators.required],
      currency_id: [null, Validators.required],
      reference: [''],
      note: [''],
      items: this.fb.array([])
    });

    this.loadAll();
  }

  /* ================= LOAD DATA ================= */

  loadAll() {
    this.loading = true;

    Promise.all([
      this.supplierService.list().toPromise(),
      this.depotService.list().toPromise(),
      this.currencyService.list().toPromise(),
      this.productService.list().toPromise(),
      this.unitService.list().toPromise(),
      this.purchaseService.list().toPromise(),
    ]).then(([suppliers, depots, currencies, products, units, purchases]: any[]) => {
      this.suppliers = suppliers || [];
      this.depots = depots || [];
      this.currencies = currencies || [];
      this.products = products || [];
      this.units = units || [];
      this.purchases = purchases?.data || [];
      this.applyFilters();
      this.loading = false;
      this.cdr.markForCheck();
    });
  }

  /* ================= FILTER ================= */
  applyFilters() {
    let filtered = [...this.purchases];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(p =>
        p.supplier?.name?.toLowerCase().includes(t) ||
        p.reference?.toLowerCase().includes(t) ||
        String(p.id).includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }

    const start = (this.currentPage - 1) * this.pageSize;
    this.pagePurchases = filtered.slice(start, start + this.pageSize);
  }


  /* ================= FORM ================= */

  get items(): FormArray {
    return this.form.get('items') as FormArray;
  }

  addItem() {
    this.items.push(this.fb.group({
      product_id: [null, Validators.required],
      unit_id: [null, Validators.required],
      qty: [1, [Validators.required, Validators.min(0.001)]],
      unit_cost: [0, [Validators.required, Validators.min(0)]],
    }));
  }

  removeItem(i: number) {
    if (this.items.length > 1) this.items.removeAt(i);
  }

  lineTotal(i: number): number {
    const l = this.items.at(i).value;
    return (l.qty || 0) * (l.unit_cost || 0);
  }

  total(): number {
    return this.items.controls.reduce(
      (sum, c) => sum + (c.value.qty * c.value.unit_cost || 0),
      0
    );
  }

  /* ================= MODAL ================= */

  openCreateModal() {
    this.form.reset();
    this.items.clear();
    this.addItem();
    this.modalOpen = true;
  }

  closeModal() {
    this.modalOpen = false;
    this.form.reset();
    this.items.clear();
  }

  /* ================= CRUD ================= */

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.purchaseService.create(this.form.value).subscribe({
      next: () => {
        this.toast.showSuccess('Achat créé (DRAFT)');
        this.closeModal();
        this.loadAll();
      },
      error: err => {
        this.toast.showError(err?.error?.message || 'Erreur création achat');
      }
    });
  }

  async postPurchase(p: any) {
    const ok = await this.confirm.confirm('Valider cet achat ?');
    if (!ok) return;

    this.purchaseService.post(p.id).subscribe({
      next: () => {
        this.toast.showSuccess('Achat posté');
        this.loadAll();
      }
    });
  }


  /* ================= SEARCH ================= */

  onSearchChange(event: Event) {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.currentPage = 1;
    this.applyFilters();
    this.cdr.markForCheck();
  }

  /* ================= PAGINATION ================= */

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.applyFilters();
    this.cdr.markForCheck();
  }


}
