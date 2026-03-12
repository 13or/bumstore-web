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
  FormsModule
} from '@angular/forms';

import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { MotifService } from './motif.service';

@Component({
  selector: 'app-motif',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './motifs.component.html',
  styleUrls: ['./motifs.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MotifsComponent implements OnInit {

  form!: FormGroup;

  motifs: any[] = [];
  pageMotifs: any[] = [];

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

  domains = ['STOCK', 'CASH'];
  types = ['IN', 'OUT', 'TRANSFER'];

  constructor(
    private fb: FormBuilder,
    private motifService: MotifService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  /* ===================== INIT ===================== */

  ngOnInit(): void {
    this.form = this.fb.group({
      domain: [{ value: 'STOCK', disabled: false }, Validators.required],
      type: [{ value: 'IN', disabled: false }, Validators.required],
      name: ['', Validators.required],
      is_active: [true]
    });

    this.loadMotifs();
  }

  /* ===================== DATA ===================== */

  loadMotifs() {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    this.motifService.list().subscribe({
      next: (res: any[]) => {
        this.motifs = Array.isArray(res) ? res : [];
        this.applyFiltersAndPagination();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.error = 'Erreur lors du chargement des motifs.';
        this.cdr.markForCheck();
      }
    });
  }

  /* ===================== FILTER / PAGINATION ===================== */

  applyFiltersAndPagination() {
    let filtered = [...this.motifs];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(m =>
        m.name?.toLowerCase().includes(t) ||
        m.domain?.toLowerCase().includes(t) ||
        m.type?.toLowerCase().includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    this.currentPage = Math.min(this.currentPage, this.totalPages);

    const start = (this.currentPage - 1) * this.pageSize;
    this.pageMotifs = filtered.slice(start, start + this.pageSize);
  }

  onSearchChange(event: Event) {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.currentPage = 1;
    this.applyFiltersAndPagination();
    this.cdr.markForCheck();
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.applyFiltersAndPagination();
    this.cdr.markForCheck();
  }

  /* ===================== MODAL ===================== */

  openCreateModal() {
    this.editing = null;
    this.form.reset({
      domain: 'STOCK',
      type: 'IN',
      name: '',
      is_active: true
    });

    this.form.get('domain')?.enable();
    this.form.get('type')?.enable();

    this.modalOpen = true;
    this.cdr.markForCheck();
  }

  openEditModal(m: any) {
    this.editing = m;
    this.form.patchValue({
      domain: m.domain,
      type: m.type,
      name: m.name,
      is_active: m.is_active
    });
    this.modalOpen = true;
    this.cdr.markForCheck();
  }

  closeModal() {
    this.modalOpen = false;
    this.editing = null;
    this.form.get('domain')?.enable();
    this.form.get('type')?.enable();
    this.form.reset();
    this.cdr.markForCheck();
  }

  /* ===================== CRUD ===================== */

  submit() {
    if (this.form.invalid) return;

    this.loading = true;
    this.cdr.markForCheck();

    const value = this.form.value;
    const req$ = this.editing
      ? this.motifService.update(this.editing.id, {
        name: value.name,
        domain: value.domain,
        type: value.type,
        is_active: value.is_active
      })
      : this.motifService.create(value);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(
          this.editing ? 'Motif mis à jour' : 'Motif créé'
        );
        this.closeModal();
        this.loadMotifs();
      },
      error: () => {
        this.loading = false;
        this.toast.showError('Erreur lors de la sauvegarde');
        this.cdr.markForCheck();
      }
    });
  }

  onToggleActive(m: any) {
    this.motifService.update(m.id, { is_active: m.is_active }).subscribe();
  }
}
