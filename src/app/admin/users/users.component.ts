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

import { UserService } from './user.service';
import { PointOfSaleService } from '../pos/point-of-sale.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';
import {UserRoleService} from './user-role.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit, AfterViewInit {

  form!: FormGroup;

  users: any[] = [];
  pageUsers: any[] = [];

  pointsOfSale: any[] = [];

  searchTerm = '';
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;

  // modals
  modalOpen = false;
  editing: any = null;

  resetForm!: FormGroup;
  resetModalOpen = false;
  resetUser: any = null;

  rolesModalOpen = false;
  selectedUserForRoles: any = null;
  availableRoles: string[] = [];
  selectedRoles: string[] = [];

  selectedUserForReset: any = null;
  generatedPassword: string | null = null;

  loading = false;
  error?: string;

  private viewReady = false;

  @ViewChild('modalCard') modalCard?: ElementRef<HTMLDivElement>;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private userRoleService: UserRoleService,
    private posService: PointOfSaleService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      username: [''],
      email: ['', Validators.email],
      phone: [''],
      password: [''],
      point_of_sale_id: [null],
      is_active: [true],
    });

    this.resetForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
      password_confirmation: ['', Validators.required],
    }, { validators: this.passwordsMatch });

    this.loadUsers();
    this.loadPos();
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
  }

  passwordsMatch(group: FormGroup) {
    const p = group.get('password')?.value;
    const c = group.get('password_confirmation')?.value;
    return p === c ? null : { mismatch: true };
  }

  openResetPassword(u: any) {
    this.resetUser = u;
    this.resetForm.reset();
    this.resetModalOpen = true;
  }

  closeResetPassword() {
    this.resetModalOpen = false;
    this.resetUser = null;
    this.resetForm.reset();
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

  loadUsers() {
    this.safeUpdate(() => {
      this.loading = true;
      this.error = undefined;
    });

    this.userService.list().subscribe({
      next: (res: any[]) => {
        this.safeUpdate(() => {
          this.users = Array.isArray(res) ? res : [];
          this.applyFiltersAndPagination();
          this.loading = false;
        });
      },
      error: () => {
        this.safeUpdate(() => {
          this.loading = false;
          this.error = 'Erreur lors du chargement des utilisateurs';
        });
      }
    });
  }

  loadPos() {
    this.posService.list().subscribe({
      next: (res: any[]) => {
        this.safeUpdate(() => {
          this.pointsOfSale = Array.isArray(res) ? res : [];
        });
      },
      error: () => {
        // facultatif
      }
    });
  }

  /* ================= FILTER / PAGINATION ================= */

  applyFiltersAndPagination() {
    let filtered = [...this.users];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(u =>
        (u.name || '').toLowerCase().includes(t) ||
        (u.username || '').toLowerCase().includes(t) ||
        (u.email || '').toLowerCase().includes(t) ||
        (u.phone || '').toLowerCase().includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    this.currentPage = Math.min(this.currentPage, this.totalPages);

    const start = (this.currentPage - 1) * this.pageSize;
    this.pageUsers = filtered.slice(start, start + this.pageSize);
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

  /* ================= MODAL USER (CRUD) ================= */

  openCreateModal() {
    this.safeUpdate(() => {
      this.editing = null;
      this.form.reset({ is_active: true, point_of_sale_id: null });
      this.modalOpen = true;
    });
  }

  openEditModal(u: any) {
    this.safeUpdate(() => {
      this.editing = u;
      this.form.patchValue({
        name: u.name,
        username: u.username,
        email: u.email,
        phone: u.phone,
        password: '', // on ne met jamais le password existant
        point_of_sale_id: u.point_of_sale_id ?? null,
        is_active: !!u.is_active,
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

  submit() {
    if (this.form.invalid) return;

    const value = { ...this.form.value };

    // si update et password vide => ne pas envoyer password
    if (this.editing && (!value.password || ('' + value.password).trim() === '')) {
      delete value.password;
    }

    this.safeUpdate(() => {
      this.loading = true;
      this.error = undefined;
    });

    const req$ = this.editing
      ? this.userService.update(this.editing.id, value)
      : this.userService.create(value);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(
          this.editing ? 'Utilisateur mis à jour' : 'Utilisateur créé'
        );
        setTimeout(() => {
          this.closeModal();
          this.loadUsers();
        });
      },
      error: (err) => {
        this.safeUpdate(() => {
          this.loading = false;
          this.error = err?.error?.message || 'Erreur lors de la sauvegarde';
        });
        this.toast.showError(this.error!);
      }
    });
  }

  onToggleActive(u: any) {
    this.userService.update(u.id, { is_active: u.is_active }).subscribe();
  }

  async deleteUser(u: any) {
    const ok = await this.confirm.confirm(
      `Supprimer l'utilisateur "${u.name}" ?`
    );
    if (!ok) return;

    this.userService.delete(u.id).subscribe({
      next: () => {
        this.toast.showSuccess('Utilisateur supprimé');
        this.loadUsers();
      },
      error: (err) => {
        this.toast.showError(
          err?.error?.message || 'Suppression impossible'
        );
      }
    });
  }

  /* ================= ROLES ASSIGNATION ================= */

  openRolesModal(u: any) {
    this.safeUpdate(() => {
      this.rolesModalOpen = true;
      this.selectedUserForRoles = u;
      this.availableRoles = [];
      this.selectedRoles = [];
    });

    // attendu côté API: { all_roles: string[], roles: string[] }
    this.userRoleService.roles(u.id).subscribe({
      next: (res: any) => {
        this.safeUpdate(() => {
          this.availableRoles = Array.isArray(res?.all_roles) ? res.all_roles : [];
          this.selectedRoles = Array.isArray(res?.roles) ? [...res.roles] : [];
        });
      },
      error: () => {
        this.toast.showError("Erreur lors du chargement des rôles");
      }
    });
  }

  closeRolesModal() {
    this.safeUpdate(() => {
      this.rolesModalOpen = false;
      this.selectedUserForRoles = null;
      this.availableRoles = [];
      this.selectedRoles = [];
    });
  }

  hasRole(role: string): boolean {
    return this.selectedRoles.includes(role);
  }

  toggleRole(role: string) {
    const i = this.selectedRoles.indexOf(role);
    if (i === -1) this.selectedRoles.push(role);
    else this.selectedRoles.splice(i, 1);
  }

  saveRoles() {
    if (!this.selectedUserForRoles) return;

    this.safeUpdate(() => (this.loading = true));

    this.userRoleService.updateRoles(this.selectedUserForRoles.id, this.selectedRoles).subscribe({
      next: () => {
        this.toast.showSuccess('Rôles mis à jour');
        setTimeout(() => {
          this.loading = false;
          this.closeRolesModal();
          this.loadUsers();
        });
      },
      error: (err) => {
        this.safeUpdate(() => (this.loading = false));
        this.toast.showError(err?.error?.message || "Erreur sauvegarde rôles");
      }
    });
  }

  /* ================= ADMIN RESET PASSWORD ================= */

  openResetModal(u: any) {
    this.safeUpdate(() => {
      this.resetModalOpen = true;
      this.selectedUserForReset = u;
      this.generatedPassword = null;
    });
  }

  get passwordMismatch(): boolean {
    return !!this.resetForm?.errors?.['mismatch'];
  }

  closeResetModal() {
    this.safeUpdate(() => {
      this.resetModalOpen = false;
      this.selectedUserForReset = null;
      this.generatedPassword = null;
    });
  }

  submitResetPassword() {
    if (this.resetForm.invalid || !this.resetUser) return;

    this.userRoleService.resetPassword(
      this.resetUser.id,
      this.resetForm.value
    ).subscribe({
      next: () => {
        this.toast.showSuccess('Mot de passe mis à jour');
        this.closeResetPassword();
      },
      error: err => {
        this.toast.showError(
          err?.error?.message || 'Erreur lors du reset'
        );
      }
    });
  }
}
