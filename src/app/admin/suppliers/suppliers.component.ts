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

import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';
import {SupplierService} from './supplier.service';

@Component({
  selector: 'app-suppliers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './suppliers.component.html',
  styleUrls: ['./suppliers.component.scss']
})
export class SuppliersComponent implements OnInit, AfterViewInit {

  form!: FormGroup;

  clients: any[] = [];
  pageSuppliers: any[] = [];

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
    private supplierService: SupplierService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  /* ================= INIT ================= */

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      email: [''],
      phone: [''],
      address: [''],
      is_active: [true]
    });

    this.loadSuppliers();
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

  loadSuppliers() {
    this.safeUpdate(() => {
      this.loading = true;
      this.error = undefined;
    });

    this.supplierService.list().subscribe({
      next: (res: any[]) => {
        this.safeUpdate(() => {
          this.clients = Array.isArray(res) ? res : [];
          this.applyFiltersAndPagination();
          this.loading = false;
        });
      },
      error: () => {
        this.safeUpdate(() => {
          this.loading = false;
          this.error = 'Erreur lors du chargement des clients';
        });
      }
    });
  }

  /* ================= FILTER / PAGINATION ================= */

  applyFiltersAndPagination() {
    let filtered = [...this.clients];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(s =>
        s.name?.toLowerCase().includes(t) ||
        s.email?.toLowerCase().includes(t) ||
        s.phone?.toLowerCase().includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    this.currentPage = Math.min(this.currentPage, this.totalPages);

    const start = (this.currentPage - 1) * this.pageSize;
    this.pageSuppliers = filtered.slice(start, start + this.pageSize);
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
      this.form.reset({ is_active: true });
      this.modalOpen = true;
    });
  }

  openEditModal(s: any) {
    this.safeUpdate(() => {
      this.editing = s;
      this.form.patchValue({
        name: s.name,
        email: s.email,
        phone: s.phone,
        address: s.address,
        is_active: s.is_active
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

    const value = this.form.value;
    this.safeUpdate(() => (this.loading = true));

    const req$ = this.editing
      ? this.supplierService.update(this.editing.id, value)
      : this.supplierService.create(value);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(
          this.editing ? 'Client mis à jour' : 'Client créé'
        );
        this.closeModal();
        this.loadSuppliers();
      },
      error: () => {
        this.safeUpdate(() => (this.loading = false));
        this.toast.showError('Erreur lors de la sauvegarde');
      }
    });
  }

  onToggleActive(s: any) {
    this.supplierService.update(s.id, { is_active: s.is_active }).subscribe();
  }

  async deleteClient(s: any) {
    const ok = await this.confirm.confirm(
      `Supprimer le client "${s.name}" ?`
    );
    if (!ok) return;

    this.supplierService.delete(s.id).subscribe({
      next: () => {
        this.toast.showSuccess('Client supprimé');
        this.loadSuppliers();
      },
      error: (err) => {
        this.toast.showError(err?.error?.message || 'Suppression impossible');
      }
    });
  }
}
