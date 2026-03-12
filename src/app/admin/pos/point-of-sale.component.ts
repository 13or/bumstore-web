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
import { PointOfSaleService } from './point-of-sale.service';

@Component({
  selector: 'app-point-of-sale',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './point-of-sale.component.html',
  styleUrls: ['./point-of-sale.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PointOfSaleComponent implements OnInit {

  form!: FormGroup;

  posList: any[] = [];        // liste complète
  pagePos: any[] = [];        // page courante

  // recherche
  searchTerm = '';

  // pagination
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;

  // modal
  modalOpen = false;
  editing: any = null;

  loading = false;
  error?: string;

  constructor(
    private fb: FormBuilder,
    private posService: PointOfSaleService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  /* ===================== INIT ===================== */

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      code: ['', Validators.required],
      address: [''],
      is_active: [true],
    });

    this.loadPos();
  }

  /* ===================== DATA ===================== */

  loadPos() {
    this.loading = true;
    this.error = undefined;

    this.cdr.markForCheck();

    this.posService.list().subscribe({
      next: (res: any[]) => {
        this.posList = Array.isArray(res) ? res : [];
        this.applyFiltersAndPagination();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.error = 'Erreur lors du chargement des points de vente.';
        this.cdr.markForCheck();
      }
    });
  }

  /* ===================== FILTER / PAGINATION ===================== */

  applyFiltersAndPagination() {
    let filtered = [...this.posList];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(p =>
        p.name?.toLowerCase().includes(t) ||
        p.code?.toLowerCase().includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    this.currentPage = Math.min(this.currentPage, this.totalPages);

    const start = (this.currentPage - 1) * this.pageSize;
    this.pagePos = filtered.slice(start, start + this.pageSize);
  }

  onSearchChange(event: Event) {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.currentPage = 1;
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
    this.form.reset({ is_active: true });
    this.modalOpen = true;
  }

  openEditModal(p: any) {
    this.editing = p;
    this.form.patchValue({
      name: p.name,
      code: p.code,
      address: p.address,
      is_active: p.is_active,
    });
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
    const value = this.form.value;

    const req$ = this.editing
      ? this.posService.update(this.editing.id, value)
      : this.posService.create(value);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(
          this.editing
            ? 'Point de vente mis à jour'
            : 'Point de vente créé'
        );
        this.closeModal();
        this.loadPos();
      },
      error: (err) => {
        this.loading = false;
        this.cdr.markForCheck();
        this.toast.showError(
          err?.error?.message || 'Erreur lors de la sauvegarde'
        );
      }
    });
  }

  onToggleActive(p: any) {
    this.posService.update(p.id, { is_active: p.is_active }).subscribe();
  }

  async deletePos(p: any) {
    const ok = await this.confirm.confirm(
      `Supprimer le point de vente "${p.name}" ?`
    );
    if (!ok) return;

    this.posService.delete(p.id).subscribe({
      next: () => {
        this.toast.showSuccess('Point de vente supprimé');
        this.loadPos();
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.toast.showError(err?.error?.message || 'Suppression impossible');
        this.cdr.markForCheck();
      }
    });
  }
}
