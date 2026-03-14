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
import { ProductService } from './product.service';
import { CategoryService } from '../categories/category.service';
import { UnitService, Uom } from '../uom/uom.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit, AfterViewInit {
  form!: FormGroup;

  products: any[] = [];
  pageProducts: any[] = [];

  categories: any[] = [];
  units: Uom[] = [];

  searchTerm = '';
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;

  modalOpen = false;
  editing: any = null;

  loading = false;
  skuLoading = false;
  importTemplateLoading = false;
  error?: string;

  imageFile: File | null = null;
  previewImage: string | null = null;

  private viewReady = false;

  @ViewChild('modalCard') modalCard?: ElementRef<HTMLDivElement>;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private categoryService: CategoryService,
    private unitService: UnitService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      category_id: [null, Validators.required],
      sku: [''],
      name: ['', Validators.required],
      description: [''],
      barcode: [''],
      qr_code: [''],
      purchase_uom_id: [null, Validators.required],
      sale_uom_id: [null, Validators.required],
      stock_uom_id: [null],
      is_active: [true]
    });

    this.loadCategories();
    this.loadUnits();
    this.loadProducts();
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
  }

  private safeUpdate(fn: () => void): void {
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

  private extractList(res: any): any[] {
    if (Array.isArray(res)) return res;
    if (res?.data && Array.isArray(res.data)) return res.data;
    return [];
  }

  private extractSku(res: any): string {
    return res?.data?.sku || res?.sku || '';
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (res: any) => {
        this.safeUpdate(() => {
          this.categories = Array.isArray(res) ? res : (res?.data || []);
        });
      }
    });
  }

  loadUnits(): void {
    this.unitService.list().subscribe({
      next: (res: any) => {
        this.safeUpdate(() => {
          this.units = Array.isArray(res) ? res : (res?.data || []);
        });
      }
    });
  }

  loadProducts(): void {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    this.productService.list().subscribe({
      next: (res: any) => {
        const arr = this.extractList(res);
        this.products = arr;
        this.applyFiltersAndPagination();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.error = 'Erreur lors du chargement des produits.';
        this.cdr.markForCheck();
      }
    });
  }

  applyFiltersAndPagination(): void {
    let filtered = [...this.products];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          (p.sku || '').toLowerCase().includes(t) ||
          (p.sku_number || '').toLowerCase().includes(t) ||
          (p.name || '').toLowerCase().includes(t) ||
          (p.barcode || '').toLowerCase().includes(t) ||
          (p.qr_code || '').toLowerCase().includes(t) ||
          (p.category?.name || '').toLowerCase().includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;

    const start = (this.currentPage - 1) * this.pageSize;
    this.pageProducts = filtered.slice(start, start + this.pageSize);
  }

  onSearchChange(event: Event): void {
    const v = (event.target as HTMLInputElement).value;
    this.safeUpdate(() => {
      this.searchTerm = v;
      this.currentPage = 1;
      this.applyFiltersAndPagination();
    });
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.safeUpdate(() => {
      this.currentPage = page;
      this.applyFiltersAndPagination();
    });
  }

  getUnitById(id?: number | null): Uom | undefined {
    if (!id) return undefined;
    return this.units.find((u) => u.id === id);
  }

  resolveUnitCategoryId(unitId?: number | null): number | null {
    const unit = this.getUnitById(unitId);
    return unit?.category_id || unit?.category?.id || null;
  }

  compatibleUnitsForForm(): Uom[] {
    const purchaseUnitId = this.form.get('purchase_uom_id')?.value;
    const saleUnitId = this.form.get('sale_uom_id')?.value;
    const stockUnitId = this.form.get('stock_uom_id')?.value;

    const categoryId =
      this.resolveUnitCategoryId(purchaseUnitId) ||
      this.resolveUnitCategoryId(saleUnitId) ||
      this.resolveUnitCategoryId(stockUnitId);

    if (!categoryId) return this.units;

    return this.units.filter((u) => (u.category_id || u.category?.id) === categoryId);
  }

  onUnitFieldChange(fieldName: 'purchase_uom_id' | 'sale_uom_id' | 'stock_uom_id'): void {
    const current = this.form.get(fieldName)?.value;
    const categoryId = this.resolveUnitCategoryId(current);

    if (!categoryId) {
      this.cdr.markForCheck();
      return;
    }

    const fields: Array<'purchase_uom_id' | 'sale_uom_id' | 'stock_uom_id'> = [
      'purchase_uom_id',
      'sale_uom_id',
      'stock_uom_id'
    ];

    for (const f of fields) {
      const id = this.form.get(f)?.value;
      const idCategory = this.resolveUnitCategoryId(id);
      if (id && idCategory && idCategory !== categoryId) {
        this.form.patchValue({ [f]: null }, { emitEvent: false });
      }
    }

    this.cdr.markForCheck();
  }

  openCreateModal(): void {
    this.safeUpdate(() => {
      this.editing = null;
      this.form.reset({
        sku: 'Auto (BUM-xxxx)',
        is_active: true,
        purchase_uom_id: null,
        sale_uom_id: null,
        stock_uom_id: null
      });
      this.imageFile = null;
      this.previewImage = null;
      this.modalOpen = true;
    });
  }

  openEditModal(p: any): void {
    this.safeUpdate(() => {
      this.editing = p;
      this.form.patchValue({
        category_id: p.category_id,
        sku: p.sku,
        name: p.name,
        description: p.description,
        barcode: p.barcode ?? null,
        qr_code: p.qr_code ?? null,
        purchase_uom_id: p.purchase_uom_id ?? p.purchase_uom?.id ?? p.purchase_unit_id ?? p.purchase_unit?.id ?? null,
        sale_uom_id: p.sale_uom_id ?? p.sale_uom?.id ?? p.sale_unit_id ?? p.sale_unit?.id ?? null,
        stock_uom_id: p.stock_uom_id ?? p.stock_uom?.id ?? p.stock_unit_id ?? p.stock_unit?.id ?? null,
        is_active: p.is_active
      });

      this.imageFile = null;
      this.previewImage = p.image_url || (p.image_path ? `/storage/${p.image_path}` : null);
      this.modalOpen = true;
    });
  }

  closeModal(): void {
    this.safeUpdate(() => {
      this.modalOpen = false;
      this.editing = null;
      this.form.reset();
      this.imageFile = null;
      this.previewImage = null;
    });
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] || null;

    this.safeUpdate(() => {
      this.imageFile = file;
      this.previewImage = null;

      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          this.safeUpdate(() => {
            this.previewImage = String(reader.result);
          });
        };
        reader.readAsDataURL(file);
      }
    });
  }

  removeImage(): void {
    this.safeUpdate(() => {
      this.imageFile = null;
      this.previewImage = null;
    });
  }

  requestSkuGeneration(): void {
    this.skuLoading = true;
    this.cdr.markForCheck();

    this.productService.generateSku().subscribe({
      next: (res) => {
        const sku = this.extractSku(res);
        if (!sku) {
          this.toast.showError('Le backend n’a pas renvoyé de SKU.');
        } else {
          this.form.patchValue({ sku });
          this.toast.showSuccess(`SKU généré : ${sku}`);
        }
        this.skuLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.skuLoading = false;
        this.toast.showError(err?.error?.message || 'Impossible de générer le SKU.');
        this.cdr.markForCheck();
      }
    });
  }

  downloadImportTemplate(): void {
    this.importTemplateLoading = true;
    this.cdr.markForCheck();

    this.productService.downloadImportTemplate().subscribe({
      next: () => {
        this.importTemplateLoading = false;
        this.toast.showSuccess('Template d’import téléchargé.');
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.importTemplateLoading = false;
        this.toast.showError(err?.error?.message || 'Impossible de télécharger le template.');
        this.cdr.markForCheck();
      }
    });
  }

  private normalizePayloadForApi(rawValue: any): Record<string, unknown> {
    const payload = { ...rawValue };

    if (!payload.sku || String(payload.sku).startsWith('Auto')) {
      delete payload.sku;
    }

    return payload;
  }

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = undefined;

    const value = this.normalizePayloadForApi(this.form.value);

    const req$ = this.editing
      ? this.productService.update(this.editing.id, value, this.imageFile)
      : this.productService.create(value, this.imageFile);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(this.editing ? 'Produit mis à jour' : 'Produit créé');

        this.modalOpen = false;
        this.editing = null;
        this.form.reset();
        this.imageFile = null;
        this.previewImage = null;

        this.loadProducts();
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Erreur lors de la sauvegarde.';
      }
    });
  }

  onToggleActive(p: any): void {
    this.productService.update(p.id, { is_active: p.is_active }, null).subscribe();
  }

  async deleteProduct(p: any): Promise<void> {
    const ok = await this.confirm.confirm(`Supprimer le produit "${p.name}" ?`);
    if (!ok) return;

    this.productService.delete(p.id).subscribe({
      next: () => {
        this.toast.showSuccess('Produit supprimé');
        this.loadProducts();
      },
      error: (err) => this.toast.showError(err?.error?.message || 'Suppression impossible')
    });
  }

  importFile: File | null = null;

  onImportSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.importFile = input.files?.[0] || null;
  }

  importProducts(): void {
    if (!this.importFile) return;

    this.productService.importExcel(this.importFile).subscribe({
      next: () => {
        this.toast.showSuccess('Produits importés avec succès');
        this.importFile = null;
        this.loadProducts();
      },
      error: (err) => {
        this.toast.showError(err?.error?.message || 'Erreur import');
      }
    });
  }
}
