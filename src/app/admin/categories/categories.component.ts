import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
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

import { CategoryService } from './category.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CategoriesComponent implements OnInit {

  form!: FormGroup;

  categories: any[] = [];
  flatCategories: any[] = [];
  pageCategories: any[] = [];

  expanded: Record<number, boolean> = {};

  searchTerm = '';
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;

  modalOpen = false;
  editing: any = null;

  loading = false;
  error?: string;

  @ViewChild('modalCard') modalCard?: ElementRef<HTMLDivElement>;

  constructor(
    private fb: FormBuilder,
    private categoriesService: CategoryService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  /* ---------------- init ---------------- */

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      parent_id: [null],
      is_active: [true]
    });

    this.loadCategories();
  }

  /* ---------------- data ---------------- */

  loadCategories() {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    this.categoriesService.getAll().subscribe({
      next: (res: any[]) => {
        this.categories = res || [];
        this.initExpanded(this.categories);
        this.flatCategories = this.flatten(this.categories);
        this.applyFiltersAndPagination();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.error = 'Erreur lors du chargement des catégories';
        this.cdr.markForCheck();
      }
    });
  }

  /* ---------------- tree ---------------- */

  toggle(c: any) {
    this.expanded[c.id] = !this.expanded[c.id];
    this.cdr.markForCheck();
  }

  private initExpanded(nodes: any[]) {
    const walk = (items: any[]) => {
      items.forEach(n => {
        if (this.expanded[n.id] === undefined) {
          this.expanded[n.id] = false;
        }
        if (n.children?.length) {
          walk(n.children);
        }
      });
    };
    walk(nodes);
  }

  flatten(nodes: any[], level = 0): any[] {
    let result: any[] = [];
    for (const n of nodes) {
      result.push({ ...n, level });
      if (n.children?.length && this.expanded[n.id]) {
        result = result.concat(this.flatten(n.children, level + 1));
      }
    }
    return result;
  }

  /* ---------------- search / pagination ---------------- */

  applyFiltersAndPagination() {
    let filtered = [...this.flatCategories];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(c =>
        c.name?.toLowerCase().includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;

    const start = (this.currentPage - 1) * this.pageSize;
    this.pageCategories = filtered.slice(start, start + this.pageSize);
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

  /* ---------------- modal ---------------- */

  openCreateModal() {
    this.editing = null;
    this.form.reset({ is_active: true });
    this.modalOpen = true;
    this.cdr.markForCheck();
  }

  openEditModal(c: any) {
    this.editing = c;
    this.form.patchValue({
      name: c.name,
      parent_id: c.parent_id,
      is_active: c.is_active
    });
    this.modalOpen = true;
    this.cdr.markForCheck();
  }

  closeModal() {
    this.modalOpen = false;
    this.editing = null;
    this.form.reset();
    this.cdr.markForCheck();
  }

  /* ---------------- crud ---------------- */

  submit() {
    if (this.form.invalid) return;

    this.loading = true;
    this.cdr.markForCheck();

    const req$ = this.editing
      ? this.categoriesService.update(this.editing.id, this.form.value)
      : this.categoriesService.create(this.form.value);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(
          this.editing ? 'Catégorie mise à jour' : 'Catégorie créée'
        );
        this.closeModal();
        this.loadCategories();
      },
      error: () => {
        this.loading = false;
        this.toast.showError('Erreur lors de la sauvegarde');
        this.cdr.markForCheck();
      }
    });
  }

  onToggleActive(c: any) {
    this.categoriesService
      .update(c.id, { is_active: c.is_active })
      .subscribe();
  }

  async deleteCategory(c: any) {
    if (c.children?.length) return;

    const ok = await this.confirm.confirm(
      `Supprimer la catégorie "${c.name}" ?`
    );
    if (!ok) return;

    this.categoriesService.delete(c.id).subscribe(() => {
      this.toast.showSuccess('Catégorie supprimée');
      this.loadCategories();
    });
  }
}
