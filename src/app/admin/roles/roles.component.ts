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
  Validators
} from '@angular/forms';

import { ChangeDetectorRef } from '@angular/core';
import { RoleService } from './role.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RolesComponent implements OnInit {

  roles: any[] = [];
  permissions: any[] = [];

  modalOpen = false;
  editing: any = null;

  form!: FormGroup;

  loading = false;
  error?: string;

  constructor(
    private fb: FormBuilder,
    private roleService: RoleService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      permissions: [[]]
    });

    this.load();
  }

  load() {
    this.loading = true;

    this.roleService.roles().subscribe({
      next: roles => {
        this.roles = roles;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.error = 'Erreur chargement rôles';
        this.cdr.markForCheck();
      }
    });

    this.roleService.permissions().subscribe(p => {
      this.permissions = p;
      this.cdr.markForCheck();
    });
  }

  openCreate() {
    this.editing = null;
    this.form.reset({ permissions: [] });
    this.modalOpen = true;
  }

  openEdit(r: any) {
    this.editing = r;
    this.form.patchValue({
      name: r.name,
      permissions: r.permissions.map((p: any) => p.name)
    });
    this.modalOpen = true;
  }

  close() {
    this.modalOpen = false;
    this.editing = null;
    this.form.reset();
  }

  togglePermission(name: string) {
    const list = [...this.form.value.permissions];
    const idx = list.indexOf(name);

    idx === -1 ? list.push(name) : list.splice(idx, 1);
    this.form.patchValue({ permissions: list });
  }

  submit() {
    if (this.form.invalid) return;

    const req$ = this.editing
      ? this.roleService.update(this.editing.id, this.form.value)
      : this.roleService.create(this.form.value);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(
          this.editing ? 'Rôle mis à jour' : 'Rôle créé'
        );
        this.close();
        this.load();
      },
      error: err => {
        this.toast.showError(err?.error?.message || 'Erreur');
      }
    });
  }

  async delete(r: any) {
    const ok = await this.confirm.confirm(
      `Supprimer le rôle "${r.name}" ?`
    );
    if (!ok) return;

    this.roleService.delete(r.id).subscribe({
      next: () => {
        this.toast.showSuccess('Rôle supprimé');
        this.load();
      },
      error: err => {
        this.toast.showError(err?.error?.message);
      }
    });
  }

  hasPermission(name: string): boolean {
    return this.form.value.permissions?.includes(name);
  }
}
