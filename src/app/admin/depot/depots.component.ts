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

import { DepotService } from './depot.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';

@Component({
  selector: 'app-depots',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './depots.component.html',
  styleUrls: ['./depots.component.scss']
})
export class DepotsComponent implements OnInit, AfterViewInit {

  form!: FormGroup;

  depots: any[] = [];
  pageDepots: any[] = [];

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
    private depotService: DepotService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      code: ['', Validators.required],
      address: [''],
      is_active: [true],
    });

    this.loadDepots();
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

  loadDepots() {
    this.safeUpdate(() => {
      this.loading = true;
      this.error = undefined;
    });

    this.depotService.list().subscribe({
      next: (res: any[]) => {
        this.safeUpdate(() => {
          this.depots = Array.isArray(res) ? res : [];
          this.applyFiltersAndPagination();
          this.loading = false;
        });
      },
      error: () => {
        this.safeUpdate(() => {
          this.loading = false;
          this.error = 'Erreur lors du chargement des dépôts';
        });
      }
    });
  }

  /* ================= FILTER / PAGINATION ================= */

  applyFiltersAndPagination() {
    let filtered = [...this.depots];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(d =>
        d.name?.toLowerCase().includes(t) ||
        d.code?.toLowerCase().includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;

    const start = (this.currentPage - 1) * this.pageSize;
    this.pageDepots = filtered.slice(start, start + this.pageSize);
  }

  onSearchChange(event: Event) {
    this.safeUpdate(() => {
      this.searchTerm = (event.target as HTMLInputElement).value;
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

  openEditModal(d: any) {
    this.safeUpdate(() => {
      this.editing = d;
      this.form.patchValue({
        name: d.name,
        code: d.code,
        address: d.address,
        is_active: d.is_active,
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
      ? this.depotService.update(this.editing.id, value)
      : this.depotService.create(value);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(
          this.editing ? 'Dépôt mis à jour' : 'Dépôt créé'
        );
        setTimeout(() => {
          this.closeModal();
          this.loadDepots();
        });
      },
      error: (err) => {
        this.loading = false;
        this.toast.showError(
          err?.error?.message || 'Erreur lors de la sauvegarde'
        );
      }
    });
  }

  onToggleActive(d: any) {
    this.depotService.update(d.id, { is_active: d.is_active }).subscribe();
  }

  async deleteDepot(d: any) {
    const ok = await this.confirm.confirm(
      `Supprimer le dépôt "${d.name}" ?`
    );
    if (!ok) return;

    this.depotService.delete(d.id).subscribe({
      next: () => {
        this.toast.showSuccess('Dépôt supprimé');
        this.loadDepots();
      },
      error: (err) => {
        this.toast.showError(
          err?.error?.message || 'Suppression impossible'
        );
      }
    });
  }
}
