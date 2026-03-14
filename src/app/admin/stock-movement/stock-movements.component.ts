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
import {StockMovementService} from './stock-movement.service';
import {MotifService} from '../motifs/motif.service';
import {ProductService} from '../products/product.service';
import {UnitService} from '../uom/uom.service';
import {DepotService} from '../depot/depot.service';
import {PointOfSaleService} from '../pos/point-of-sale.service';

@Component({
  selector: 'app-stock-movements',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './stock-movements.component.html',
  styleUrls: ['./stock-movements.component.scss']
})
export class StockMovementsComponent implements OnInit, AfterViewInit {

  form!: FormGroup;

  movements: any[] = [];
  pageMovements: any[] = [];

  motifs: any[] = [];
  products: any[] = [];
  units: any[] = [];
  depots: any[] = [];
  posList: any[] = [];

  searchTerm = '';
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;

  modalOpen = false;
  editing: any = null;

  loading = false;
  downloadingInitialStock = false;
  error?: string;

  private viewReady = false;

  @ViewChild('modalCard') modalCard?: ElementRef<HTMLDivElement>;

  constructor(
    private fb: FormBuilder,
    private movementService: StockMovementService,
    private motifService: MotifService,
    private productService: ProductService,
    private unitService: UnitService,
    private depotService: DepotService,
    private posService: PointOfSaleService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      motif_id: [null, Validators.required],
      direction: ['IN', Validators.required],
      status: ['POSTED', Validators.required],
      reference: [''],
      note: [''],

      from_depot_id: [null],
      from_point_of_sale_id: [null],
      to_depot_id: [null],
      to_point_of_sale_id: [null],

      lines: [[]],
    });

    this.loadRefs();
    this.loadMovements();
    this.ensureAtLeastOneLine();
  }

  ngAfterViewInit(): void { this.viewReady = true; }

  private safeUpdate(fn: () => void) {
    if (this.viewReady) { fn(); this.cdr.detectChanges(); }
    else setTimeout(() => { fn(); this.cdr.detectChanges(); });
  }

  private extractList(res: any): any[] {
    if (Array.isArray(res)) return res;
    if (res?.data && Array.isArray(res.data)) return res.data;
    return [];
  }

  loadRefs() {
    this.motifService.list().subscribe(res => this.motifs = Array.isArray(res) ? res : (res || []));
    this.productService.list().subscribe(res => this.products = this.extractList(res));
    this.unitService.list().subscribe(res => this.units = Array.isArray(res) ? res : (res || []));
    this.depotService.list().subscribe(res => this.depots = Array.isArray(res) ? res : (res || []));
    this.posService.list().subscribe(res => this.posList = Array.isArray(res) ? res : (res || []));
  }

  loadMovements() {
    this.safeUpdate(() => { this.loading = true; this.error = undefined; });

    this.movementService.list().subscribe({
      next: (res: any) => {
        const arr = this.extractList(res);
        this.safeUpdate(() => {
          this.movements = arr;
          this.applyFiltersAndPagination();
          this.loading = false;
        });
      },
      error: () => {
        this.safeUpdate(() => {
          this.loading = false;
          this.error = 'Erreur lors du chargement des mouvements.';
        });
      }
    });
  }

  applyFiltersAndPagination() {
    let filtered = [...this.movements];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(m =>
        (m.reference || '').toLowerCase().includes(t) ||
        (m.direction || '').toLowerCase().includes(t) ||
        (m.status || '').toLowerCase().includes(t) ||
        (m.motif?.name || '').toLowerCase().includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;

    const start = (this.currentPage - 1) * this.pageSize;
    this.pageMovements = filtered.slice(start, start + this.pageSize);
  }


  downloadInitialStockFile(): void {
    this.downloadingInitialStock = true;
    this.cdr.markForCheck();

    this.movementService.downloadInitialStockTemplate().subscribe({
      next: () => {
        this.downloadingInitialStock = false;
        this.toast.showSuccess('Template stock initial téléchargé.');
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.downloadingInitialStock = false;
        this.toast.showError(err?.error?.message || 'Impossible de télécharger le fichier de stock initial.');
        this.cdr.markForCheck();
      }
    });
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
      this.form.reset({
        direction: 'IN',
        status: 'POSTED',
        from_depot_id: null,
        from_point_of_sale_id: null,
        to_depot_id: null,
        to_point_of_sale_id: null,
        lines: [],
      });
      this.modalOpen = true;
      this.ensureAtLeastOneLine();
    });
  }

  openEditModal(m: any) {
    // Simplifié: on édite seulement note/status ici (comme ton controller update)
    this.safeUpdate(() => {
      this.editing = m;
      this.form.patchValue({
        status: m.status,
        note: m.note || ''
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

  // -------- LINES ----------
  get lines(): any[] {
    return (this.form.get('lines')?.value || []) as any[];
  }

  ensureAtLeastOneLine() {
    this.safeUpdate(() => {
      const lines = this.lines;
      if (!lines.length) {
        this.form.patchValue({
          lines: [{ product_id: null, unit_id: null, qty: 1 }]
        });
      }
    });
  }

  addLine() {
    this.safeUpdate(() => {
      const next = [...this.lines, { product_id: null, unit_id: null, qty: 1 }];
      this.form.patchValue({ lines: next });
    });
  }

  removeLine(i: number) {
    this.safeUpdate(() => {
      const next = [...this.lines];
      next.splice(i, 1);
      this.form.patchValue({ lines: next.length ? next : [{ product_id: null, unit_id: null, qty: 1 }] });
    });
  }

  // -------- LOCATIONS ----------
  onDirectionChange() {
    const dir = this.form.value.direction;

    this.safeUpdate(() => {
      if (dir === 'IN') {
        this.form.patchValue({ from_depot_id: null, from_point_of_sale_id: null });
      }
      if (dir === 'OUT') {
        this.form.patchValue({ to_depot_id: null, to_point_of_sale_id: null });
      }
      // TRANSFER: garder les 2
    });
  }

  onFromChanged(kind: 'depot'|'pos') {
    if (kind === 'depot' && this.form.value.from_depot_id) this.form.patchValue({ from_point_of_sale_id: null });
    if (kind === 'pos' && this.form.value.from_point_of_sale_id) this.form.patchValue({ from_depot_id: null });
  }

  onToChanged(kind: 'depot'|'pos') {
    if (kind === 'depot' && this.form.value.to_depot_id) this.form.patchValue({ to_point_of_sale_id: null });
    if (kind === 'pos' && this.form.value.to_point_of_sale_id) this.form.patchValue({ to_depot_id: null });
  }


  private categoryIdFromUnit(unitId?: number): number | null {
    if (!unitId) return null;
    const unit = this.units.find((u) => u.id === Number(unitId));
    return unit?.category_id || unit?.category?.id || null;
  }

  compatibleUnitsForLine(i: number): any[] {
    const line = this.lines[i] || {};
    const productId = Number(line.product_id);
    if (!productId) return this.units;

    const product = this.products.find((p) => p.id === productId);
    const categoryId =
      this.categoryIdFromUnit(product?.purchase_uom_id || product?.purchase_uom?.id || product?.purchase_unit_id || product?.purchase_unit?.id) ||
      this.categoryIdFromUnit(product?.sale_uom_id || product?.sale_uom?.id || product?.sale_unit_id || product?.sale_unit?.id) ||
      this.categoryIdFromUnit(product?.stock_uom_id || product?.stock_uom?.id || product?.stock_unit_id || product?.stock_unit?.id);

    if (!categoryId) return this.units;

    return this.units.filter((u) => (u.category_id || u.category?.id) === categoryId);
  }

  onLineProductChange(i: number): void {
    const line = { ...(this.lines[i] || {}) };
    if (!line.unit_id) return;

    const valid = this.compatibleUnitsForLine(i).some((u) => u.id === Number(line.unit_id));
    if (!valid) {
      line.unit_id = null;
      const next = [...this.lines];
      next[i] = line;
      this.form.patchValue({ lines: next });
    }
  }

  private validateLocations(): string | null {
    const v = this.form.value;
    const fromOk = !!v.from_depot_id || !!v.from_point_of_sale_id;
    const toOk = !!v.to_depot_id || !!v.to_point_of_sale_id;

    if (v.direction === 'IN' && !toOk) return 'Pour IN: destination (dépôt ou POS) requise.';
    if (v.direction === 'OUT' && !fromOk) return 'Pour OUT: source (dépôt ou POS) requise.';
    if (v.direction === 'TRANSFER' && (!fromOk || !toOk)) return 'Pour TRANSFER: source ET destination requises.';
    return null;
  }

  submit() {
    if (this.form.invalid) return;

    const locErr = this.validateLocations();
    if (locErr) { this.toast.showError(locErr); return; }

    const payload = this.form.value;

    // Edit mode: update status/note
    if (this.editing) {
      this.safeUpdate(() => { this.loading = true; this.error = undefined; });
      this.movementService.update(this.editing.id, { status: payload.status, note: payload.note }).subscribe({
        next: () => {
          this.toast.showSuccess('Mouvement mis à jour');
          setTimeout(() => { this.closeModal(); this.loadMovements(); });
        },
        error: (err) => {
          this.safeUpdate(() => { this.loading = false; this.error = err?.error?.message || 'Erreur.'; });
          this.toast.showError(this.error!);
        }
      });
      return;
    }

    // Create mode
    if (!Array.isArray(payload.lines) || payload.lines.length < 1) {
      this.toast.showError('Ajoute au moins une ligne.');
      return;
    }

    this.safeUpdate(() => { this.loading = true; this.error = undefined; });

    this.movementService.create(payload).subscribe({
      next: () => {
        this.toast.showSuccess('Mouvement créé');
        setTimeout(() => { this.closeModal(); this.loadMovements(); });
      },
      error: (err) => {
        this.safeUpdate(() => { this.loading = false; this.error = err?.error?.message || 'Erreur.'; });
        this.toast.showError(this.error!);
      }
    });
  }

  async deleteMovement(m: any) {
    const ok = await this.confirm.confirm(`Supprimer ce mouvement ?`);
    if (!ok) return;

    this.movementService.delete(m.id).subscribe({
      next: () => { this.toast.showSuccess('Supprimé'); this.loadMovements(); },
      error: (err) => this.toast.showError(err?.error?.message || 'Suppression impossible')
    });
  }

  directionBadgeClass(dir: string) {
    if (dir === 'IN') return 'badge-in';
    if (dir === 'OUT') return 'badge-out';
    return 'badge-tr';
  }
}
