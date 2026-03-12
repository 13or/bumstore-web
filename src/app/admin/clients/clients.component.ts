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

import { ClientService } from './client.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.scss']
})
export class ClientsComponent implements OnInit, AfterViewInit {

  form!: FormGroup;

  clients: any[] = [];
  pageClients: any[] = [];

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
    private clientService: ClientService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  /* ================= INIT ================= */

  ngOnInit(): void {
    this.form = this.fb.group({
      full_name: ['', Validators.required],
      email: [''],
      phone: [''],
      address: [''],
      is_active: [true]
    });

    this.loadClients();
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

  loadClients() {
    this.safeUpdate(() => {
      this.loading = true;
      this.error = undefined;
    });

    this.clientService.list().subscribe({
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
      filtered = filtered.filter(c =>
        c.full_name?.toLowerCase().includes(t) ||
        c.email?.toLowerCase().includes(t) ||
        c.phone?.toLowerCase().includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    this.currentPage = Math.min(this.currentPage, this.totalPages);

    const start = (this.currentPage - 1) * this.pageSize;
    this.pageClients = filtered.slice(start, start + this.pageSize);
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

  openEditModal(c: any) {
    this.safeUpdate(() => {
      this.editing = c;
      this.form.patchValue({
        full_name: c.full_name,
        email: c.email,
        phone: c.phone,
        address: c.address,
        is_active: c.is_active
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
      ? this.clientService.update(this.editing.id, value)
      : this.clientService.create(value);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(
          this.editing ? 'Client mis à jour' : 'Client créé'
        );
        this.closeModal();
        this.loadClients();
      },
      error: () => {
        this.safeUpdate(() => (this.loading = false));
        this.toast.showError('Erreur lors de la sauvegarde');
      }
    });
  }

  onToggleActive(c: any) {
    this.clientService.update(c.id, { is_active: c.is_active }).subscribe();
  }

  async deleteClient(c: any) {
    const ok = await this.confirm.confirm(
      `Supprimer le client "${c.full_name}" ?`
    );
    if (!ok) return;

    this.clientService.delete(c.id).subscribe({
      next: () => {
        this.toast.showSuccess('Client supprimé');
        this.loadClients();
      },
      error: (err) => {
        this.toast.showError(err?.error?.message || 'Suppression impossible');
      }
    });
  }
}
