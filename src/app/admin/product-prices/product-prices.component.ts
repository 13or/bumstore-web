import {
  Component,
  OnInit,
  AfterViewInit,
  ChangeDetectorRef,
  ElementRef,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';


import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';
import {ProductPricesService} from './product-prices.service';
import {ProductService} from '../products/product.service';
import {CurrencyService} from '../currencies/currency.service';
import {UnitService} from '../uom/uom.service';
import {PointOfSaleService} from '../pos/point-of-sale.service';
import {DepotService} from '../depot/depot.service';

@Component({
  selector: 'app-product-prices',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './product-prices.component.html',
  styleUrls: ['./product-prices.component.scss']
})
export class ProductPricesComponent implements OnInit, AfterViewInit {

  form!: FormGroup;

  prices: any[] = [];
  pagePrices: any[] = [];

  products: any[] = [];
  currencies: any[] = [];
  units: any[] = [];
  posList: any[] = [];
  depots: any[] = [];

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
    private priceService: ProductPricesService,
    private productService: ProductService,
    private currencyService: CurrencyService,
    private unitService: UnitService,
    private posService: PointOfSaleService,
    private depotService: DepotService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      product_id: [null, Validators.required],
      point_of_sale_id: [null],
      depot_id: [null],
      currency_id: [null, Validators.required],
      unit_id: [null, Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      is_active: [true],
    });

    this.loadRefs();
    this.loadPrices();
  }

  ngAfterViewInit(): void { this.viewReady = true; }

  private safeUpdate(fn: () => void) {
    if (this.viewReady) {
      fn(); this.cdr.detectChanges();
    } else {
      setTimeout(() => { fn(); this.cdr.detectChanges(); });
    }
  }

  private extractList(res: any): any[] {
    if (Array.isArray(res)) return res;
    if (res?.data && Array.isArray(res.data)) return res.data;
    return [];
  }

  loadRefs() {
    this.productService.list().subscribe(res => this.products = this.extractList(res));
    this.currencyService.list().subscribe(res => this.currencies = Array.isArray(res) ? res : (res || []));
    this.unitService.list().subscribe(res => this.units = Array.isArray(res) ? res : (res || []));
    this.posService.list().subscribe(res => this.posList = Array.isArray(res) ? res : (res || []));
    this.depotService.list().subscribe(res => this.depots = Array.isArray(res) ? res : (res || []));
  }

  loadPrices() {
    this.safeUpdate(() => { this.loading = true; this.error = undefined; });

    this.priceService.list().subscribe({
      next: (res: any) => {
        const arr = this.extractList(res);
        this.safeUpdate(() => {
          this.prices = arr;
          this.applyFiltersAndPagination();
          this.loading = false;
        });
      },
      error: () => {
        this.safeUpdate(() => {
          this.loading = false;
          this.error = 'Erreur lors du chargement des prix.';
        });
      }
    });
  }

  applyFiltersAndPagination() {
    let filtered = [...this.prices];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(pp =>
        (pp.product?.name || '').toLowerCase().includes(t) ||
        (pp.product?.sku || '').toLowerCase().includes(t) ||
        (pp.currency?.code || '').toLowerCase().includes(t) ||
        (pp.unit?.name || '').toLowerCase().includes(t) ||
        (pp.point_of_sale?.name || pp.pointOfSale?.name || '').toLowerCase().includes(t) ||
        (pp.depot?.name || '').toLowerCase().includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;

    const start = (this.currentPage - 1) * this.pageSize;
    this.pagePrices = filtered.slice(start, start + this.pageSize);
  }

  onSearchChange(event: Event) {
    const v = (event.target as HTMLInputElement).value;
    this.safeUpdate(() => {
      this.searchTerm = v;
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

  openCreateModal() {
    this.safeUpdate(() => {
      this.editing = null;
      this.form.reset({ is_active: true, price: 0, point_of_sale_id: null, depot_id: null });
      this.modalOpen = true;
    });
  }

  openEditModal(pp: any) {
    this.safeUpdate(() => {
      this.editing = pp;
      this.form.patchValue({
        product_id: pp.product_id,
        point_of_sale_id: pp.point_of_sale_id,
        depot_id: pp.depot_id,
        currency_id: pp.currency_id,
        unit_id: pp.unit_id,
        price: pp.price,
        is_active: pp.is_active,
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

  // Empêcher POS et DEPOT à la fois
  onLocationChanged(changed: 'pos' | 'depot') {
    const pos = this.form.get('point_of_sale_id');
    const dep = this.form.get('depot_id');
    if (!pos || !dep) return;

    if (changed === 'pos' && pos.value) dep.setValue(null);
    if (changed === 'depot' && dep.value) pos.setValue(null);
  }

  submit() {
    if (this.form.invalid) return;

    const value = this.form.value;

    if (!value.point_of_sale_id && !value.depot_id) {
      this.toast.showError('Choisis un Point de vente ou un Dépôt.');
      return;
    }

    this.safeUpdate(() => { this.loading = true; this.error = undefined; });

    const req$ = this.editing
      ? this.priceService.update(this.editing.id, value)
      : this.priceService.create(value);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(this.editing ? 'Prix mis à jour' : 'Prix créé');
        setTimeout(() => { this.closeModal(); this.loadPrices(); });
      },
      error: (err) => {
        this.safeUpdate(() => {
          this.loading = false;
          this.error = err?.error?.message || 'Erreur lors de la sauvegarde.';
        });
        this.toast.showError(this.error!);
      }
    });
  }

  onToggleActive(pp: any) {
    this.priceService.update(pp.id, { is_active: pp.is_active }).subscribe();
  }

  async deletePrice(pp: any) {
    const ok = await this.confirm.confirm(`Supprimer ce prix ?`);
    if (!ok) return;

    this.priceService.delete(pp.id).subscribe({
      next: () => { this.toast.showSuccess('Supprimé'); this.loadPrices(); },
      error: (err) => this.toast.showError(err?.error?.message || 'Suppression impossible')
    });
  }
}
