import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfirmService } from '../../core/services/confirm.service';
import { ToastService } from '../../core/services/toast.service';
import { Uom, UomCategory, UnitService } from './uom.service';

@Component({
  selector: 'app-uom',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './uom.component.html',
  styleUrls: ['./uom.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UomComponent implements OnInit {
  unitForm!: FormGroup;
  categoryForm!: FormGroup;

  units: Uom[] = [];
  categories: UomCategory[] = [];

  pageUnits: Uom[] = [];
  pageCategories: UomCategory[] = [];

  searchUnit = '';
  searchCategory = '';

  activeTab: 'units' | 'categories' = 'units';

  currentPageUnits = 1;
  totalPagesUnits = 1;
  currentPageCategories = 1;
  totalPagesCategories = 1;
  pageSize = 10;

  loading = false;
  error?: string;

  unitModalOpen = false;
  categoryModalOpen = false;
  editingUnit: Uom | null = null;
  editingCategory: UomCategory | null = null;

  constructor(
    private fb: FormBuilder,
    private unitService: UnitService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.unitForm = this.fb.group({
      name: ['', Validators.required],
      symbol: ['', Validators.required],
      category_id: [null, Validators.required],
      uom_type: ['reference', Validators.required],
      factor: [1, [Validators.required, Validators.min(0.000001)]],
      is_reference: [false],
      is_active: [true]
    });

    this.categoryForm = this.fb.group({
      name: ['', Validators.required],
      code: [''],
      is_active: [true]
    });

    this.loadAll();
  }

  loadAll(): void {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    Promise.all([
      this.unitService.list().toPromise(),
      this.unitService.listCategories().toPromise()
    ])
      .then(([units, categories]) => {
        this.units = this.normalizeArray<Uom>(units);
        this.categories = this.normalizeArray<UomCategory>(categories);

        this.applyUnitFilters();
        this.applyCategoryFilters();

        this.loading = false;
        this.cdr.markForCheck();
      })
      .catch(() => {
        this.loading = false;
        this.error = "Erreur lors du chargement des unités/catégories.";
        this.cdr.markForCheck();
      });
  }

  private normalizeArray<T>(res: unknown): T[] {
    if (Array.isArray(res)) {
      return res as T[];
    }

    if (Array.isArray((res as { data?: unknown[] })?.data)) {
      return (res as { data: T[] }).data;
    }

    return [];
  }

  categoryNameById(id?: number): string {
    if (!id) return '-';
    return this.categories.find((c) => c.id === id)?.name || '-';
  }

  private unitFactor(unit: Uom): number {
    const numericFactor = Number(unit.factor ?? unit.ratio ?? 1);
    return Number.isFinite(numericFactor) && numericFactor > 0 ? numericFactor : 1;
  }

  private isReferenceUnit(unit: Uom): boolean {
    return !!unit.is_reference || unit.uom_type === 'reference' || this.unitFactor(unit) === 1;
  }

  private getReferenceUnitInCategory(unit: Uom): Uom | undefined {
    const categoryId = unit.category_id ?? unit.category?.id;
    if (!categoryId) {
      return undefined;
    }

    return this.units.find((candidate) => {
      const candidateCategoryId = candidate.category_id ?? candidate.category?.id;
      return candidateCategoryId === categoryId && this.isReferenceUnit(candidate);
    });
  }

  conversionLabel(u: Uom): string {
    const ratio = this.unitFactor(u);
    if (this.isReferenceUnit(u)) {
      return `Unité de référence (${ratio.toFixed(4)})`;
    }

    if (u.uom_type === 'bigger') {
      return `1 ${u.symbol} = ${ratio.toFixed(4)} unité(s) référence`;
    }

    if (u.uom_type === 'smaller') {
      return `${ratio.toFixed(4)} ${u.symbol} = 1 unité référence`;
    }

    return `Facteur: ${ratio.toFixed(4)}`;
  }

  differenceWithReferenceLabel(unit: Uom): string {
    if (this.isReferenceUnit(unit)) {
      return 'Base (écart 0%)';
    }

    const ratio = this.unitFactor(unit);
    const referenceUnit = this.getReferenceUnitInCategory(unit);
    const referenceSymbol = referenceUnit?.symbol || 'réf.';

    if (unit.uom_type === 'bigger') {
      const percent = ((ratio - 1) * 100).toFixed(2);
      return `+${percent}% vs ${referenceSymbol} (plus grande)`;
    }

    if (unit.uom_type === 'smaller') {
      const equivalent = (1 / ratio).toFixed(4);
      return `${equivalent} ${unit.symbol} = 1 ${referenceSymbol}`;
    }

    return `Facteur relatif: ${ratio.toFixed(4)} ${unit.symbol}`;
  }

  setTab(tab: 'units' | 'categories'): void {
    this.activeTab = tab;
    this.cdr.markForCheck();
  }

  applyUnitFilters(): void {
    let filtered = [...this.units];

    const term = this.searchUnit.trim().toLowerCase();
    if (term) {
      filtered = filtered.filter((u) => {
        const categoryName = this.categoryNameById(u.category_id ?? u.category?.id).toLowerCase();
        return (
          (u.name || '').toLowerCase().includes(term) ||
          (u.symbol || '').toLowerCase().includes(term) ||
          categoryName.includes(term)
        );
      });
    }

    this.totalPagesUnits = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    if (this.currentPageUnits > this.totalPagesUnits) {
      this.currentPageUnits = this.totalPagesUnits;
    }

    const start = (this.currentPageUnits - 1) * this.pageSize;
    this.pageUnits = filtered.slice(start, start + this.pageSize);
  }

  applyCategoryFilters(): void {
    let filtered = [...this.categories];
    const term = this.searchCategory.trim().toLowerCase();

    if (term) {
      filtered = filtered.filter(
        (c) =>
          (c.name || '').toLowerCase().includes(term) ||
          (c.code || '').toLowerCase().includes(term)
      );
    }

    this.totalPagesCategories = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    if (this.currentPageCategories > this.totalPagesCategories) {
      this.currentPageCategories = this.totalPagesCategories;
    }

    const start = (this.currentPageCategories - 1) * this.pageSize;
    this.pageCategories = filtered.slice(start, start + this.pageSize);
  }

  onSearchUnit(event: Event): void {
    this.searchUnit = (event.target as HTMLInputElement).value;
    this.currentPageUnits = 1;
    this.applyUnitFilters();
    this.cdr.markForCheck();
  }

  onSearchCategory(event: Event): void {
    this.searchCategory = (event.target as HTMLInputElement).value;
    this.currentPageCategories = 1;
    this.applyCategoryFilters();
    this.cdr.markForCheck();
  }

  goToUnitsPage(page: number): void {
    if (page < 1 || page > this.totalPagesUnits) return;
    this.currentPageUnits = page;
    this.applyUnitFilters();
    this.cdr.markForCheck();
  }

  goToCategoriesPage(page: number): void {
    if (page < 1 || page > this.totalPagesCategories) return;
    this.currentPageCategories = page;
    this.applyCategoryFilters();
    this.cdr.markForCheck();
  }

  openCreateUnitModal(): void {
    this.editingUnit = null;
    this.unitForm.reset({
      category_id: null,
      uom_type: 'reference',
      factor: 1,
      is_reference: false,
      is_active: true
    });
    this.unitModalOpen = true;
    this.cdr.markForCheck();
  }

  openEditUnitModal(unit: Uom): void {
    this.editingUnit = unit;
    this.unitForm.patchValue({
      name: unit.name,
      symbol: unit.symbol,
      category_id: unit.category_id ?? unit.category?.id ?? null,
      uom_type: unit.uom_type ?? (unit.is_reference ? 'reference' : 'smaller'),
      factor: this.unitFactor(unit),
      is_reference: !!unit.is_reference,
      is_active: unit.is_active ?? true
    });
    this.unitModalOpen = true;
    this.cdr.markForCheck();
  }

  closeUnitModal(): void {
    this.unitModalOpen = false;
    this.editingUnit = null;
    this.unitForm.reset();
    this.cdr.markForCheck();
  }

  openCreateCategoryModal(): void {
    this.editingCategory = null;
    this.categoryForm.reset({ is_active: true });
    this.categoryModalOpen = true;
    this.cdr.markForCheck();
  }

  openEditCategoryModal(category: UomCategory): void {
    this.editingCategory = category;
    this.categoryForm.patchValue(category);
    this.categoryModalOpen = true;
    this.cdr.markForCheck();
  }

  closeCategoryModal(): void {
    this.categoryModalOpen = false;
    this.editingCategory = null;
    this.categoryForm.reset();
    this.cdr.markForCheck();
  }

  submitUnit(): void {
    if (this.unitForm.invalid) {
      this.unitForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.cdr.markForCheck();

    const payload = this.unitForm.value;

    const req$ = this.editingUnit
      ? this.unitService.update(this.editingUnit.id, payload)
      : this.unitService.create(payload);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(this.editingUnit ? 'Unité mise à jour.' : 'Unité créée.');
        this.closeUnitModal();
        this.loadAll();
      },
      error: (err) => {
        this.loading = false;
        this.toast.showError(err?.error?.message || 'Erreur de sauvegarde unité.');
        this.cdr.markForCheck();
      }
    });
  }

  submitCategory(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.cdr.markForCheck();

    const payload = this.categoryForm.value;

    const req$ = this.editingCategory
      ? this.unitService.updateCategory(this.editingCategory.id, payload)
      : this.unitService.createCategory(payload);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(this.editingCategory ? 'Catégorie mise à jour.' : 'Catégorie créée.');
        this.closeCategoryModal();
        this.loadAll();
      },
      error: (err) => {
        this.loading = false;
        this.toast.showError(err?.error?.message || 'Erreur de sauvegarde catégorie.');
        this.cdr.markForCheck();
      }
    });
  }

  async deleteUnit(unit: Uom): Promise<void> {
    const ok = await this.confirm.confirm(`Supprimer l'unité "${unit.name}" ?`);
    if (!ok) return;

    this.unitService.delete(unit.id).subscribe({
      next: () => {
        this.toast.showSuccess('Unité supprimée.');
        this.loadAll();
      },
      error: (err) => this.toast.showError(err?.error?.message || 'Suppression impossible.')
    });
  }

  async deleteCategory(category: UomCategory): Promise<void> {
    const ok = await this.confirm.confirm(`Supprimer la catégorie "${category.name}" ?`);
    if (!ok) return;

    this.unitService.deleteCategory(category.id).subscribe({
      next: () => {
        this.toast.showSuccess('Catégorie supprimée.');
        this.loadAll();
      },
      error: (err) => this.toast.showError(err?.error?.message || 'Suppression impossible.')
    });
  }
}
