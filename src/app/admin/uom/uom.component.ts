import {
  Component,
  OnInit,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule
} from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { UnitService } from './uom.service';

@Component({
  selector: 'app-uom',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './uom.component.html',
  styleUrls: ['./uom.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UomComponent implements OnInit {

  form!: FormGroup;

  units: any[] = [];
  pageUnits: any[] = [];

  searchTerm = '';
  sortColumn: 'id' | 'name' | 'symbol' = 'id';
  sortDirection: 'asc' | 'desc' = 'asc';

  currentPage = 1;
  pageSize = 10;
  totalPages = 1;

  modalOpen = false;
  editing: any = null;

  loading = false;
  error?: string;

  constructor(
    private fb: FormBuilder,
    private uomService: UnitService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      symbol: ['', Validators.required],
      is_active: [false],
    });

    this.loadUnits();
  }

  /* ===================== DATA ===================== */

  loadUnits() {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    this.uomService.list().subscribe({
      next: (res: any[]) => {
        this.units = Array.isArray(res) ? res : [];
        this.applyFiltersAndPagination();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.error = 'Erreur lors du chargement des unités.';
        this.cdr.markForCheck();
      }
    });
  }

  /* ===================== FILTER / SORT ===================== */

  applyFiltersAndPagination() {
    let filtered = [...this.units];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(u =>
        (u.name || '').toLowerCase().includes(t) ||
        (u.symbol || '').toLowerCase().includes(t)
      );
    }

    filtered.sort((a, b) => {
      const va = this.sortColumn === 'id' ? a.id : (a[this.sortColumn] || '');
      const vb = this.sortColumn === 'id' ? b.id : (b[this.sortColumn] || '');
      return this.sortDirection === 'asc'
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    this.currentPage = Math.min(this.currentPage, this.totalPages);

    const start = (this.currentPage - 1) * this.pageSize;
    this.pageUnits = filtered.slice(start, start + this.pageSize);
  }

  onSearchChange(event: Event) {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.currentPage = 1;
    this.applyFiltersAndPagination();
  }

  changeSort(column: 'id' | 'name' | 'symbol') {
    this.sortDirection =
      this.sortColumn === column && this.sortDirection === 'asc'
        ? 'desc'
        : 'asc';
    this.sortColumn = column;
    this.applyFiltersAndPagination();
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.applyFiltersAndPagination();
  }

  /* ===================== MODAL ===================== */

  openCreateModal() {
    this.editing = null;
    this.form.reset({ is_active: false });
    this.modalOpen = true;
  }

  openEditModal(u: any) {
    this.editing = u;
    this.form.patchValue(u);
    this.modalOpen = true;
  }

  closeModal() {
    this.modalOpen = false;
    this.editing = null;
    this.form.reset();
  }

  /* ===================== CRUD ===================== */

  submit() {
    if (this.form.invalid) return;

    this.loading = true;
    this.cdr.markForCheck();

    const req$ = this.editing
      ? this.uomService.update(this.editing.id, this.form.value)
      : this.uomService.create(this.form.value);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(
          this.editing ? 'Unité mise à jour' : 'Unité créée'
        );
        this.closeModal();
        this.loadUnits();
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
        this.toast.showError('Erreur lors de la sauvegarde');
      }
    });
  }

  onToggleActive(u: any) {
    this.uomService.update(u.id, { is_active: u.is_active }).subscribe();
  }

  async deleteUnit(u: any) {
    const ok = await this.confirm.confirm(`Supprimer "${u.name}" ?`);
    if (!ok) return;
    this.toast.showWarning('Suppression non implémentée.');
    this.cdr.markForCheck();
  }
}
