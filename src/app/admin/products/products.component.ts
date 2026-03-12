import {
  Component,
  OnInit,
  AfterViewInit,
  ChangeDetectorRef,
  ElementRef,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';

import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';
import {ProductService} from './product.service';
import {CategoryService} from '../categories/category.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit, AfterViewInit {

  form!: FormGroup;

  products: any[] = [];
  pageProducts: any[] = [];

  categories: any[] = [];

  searchTerm = '';
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;

  modalOpen = false;
  editing: any = null;

  loading = false;
  error?: string;

  imageFile: File | null = null;
  previewImage: string | null = null;

  private viewReady = false;

  @ViewChild('modalCard') modalCard?: ElementRef<HTMLDivElement>;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private categoryService: CategoryService,
    private toast: ToastService,
    private confirm: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      category_id: [null, Validators.required],
      sku: [''],
      name: ['', Validators.required],
      description: [''],
      is_active: [true],
    });

    this.loadCategories();
    this.loadProducts();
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

  private extractList(res: any): any[] {
    if (Array.isArray(res)) return res;
    if (res?.data && Array.isArray(res.data)) return res.data; // paginate()
    return [];
  }

  loadCategories() {
    this.categoryService.getAll().subscribe({
      next: (res: any) => {
        this.safeUpdate(() => {
          this.categories = Array.isArray(res) ? res : (res?.data || []);
        });
      }
    });
  }

  loadProducts() {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    this.productService.list().subscribe({
      next: (res: any) => {
        const arr = this.extractList(res);
        this.products = arr;
        this.applyFiltersAndPagination();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.error = 'Erreur lors du chargement des produits.';
        this.cdr.markForCheck();
      }
    });
  }

  applyFiltersAndPagination() {
    let filtered = [...this.products];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(p =>
        (p.sku || '').toLowerCase().includes(t) ||
        (p.name || '').toLowerCase().includes(t) ||
        (p.category?.name || '').toLowerCase().includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;

    const start = (this.currentPage - 1) * this.pageSize;
    this.pageProducts = filtered.slice(start, start + this.pageSize);
  }

  onSearchChange(event: Event) {
    const v = (event.target as HTMLInputElement).value;
    this.safeUpdate(() => {
      this.searchTerm = v;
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

  openCreateModal() {
    this.safeUpdate(() => {
      this.editing = null;
      this.form.patchValue({ sku: 'Auto (BUM-xxxx)' });
      this.form.reset({ is_active: true });
      this.imageFile = null;
      this.previewImage = null;
      this.modalOpen = true;
    });
  }

  openEditModal(p: any) {
    this.safeUpdate(() => {
      this.editing = p;
      this.form.patchValue({
        category_id: p.category_id,
        sku: p.sku,
        name: p.name,
        description: p.description,
        is_active: p.is_active,
      });

      this.imageFile = null;
      this.previewImage = p.image_url || (p.image_path ? `/storage/${p.image_path}` : null);
      this.modalOpen = true;
    });
  }

  closeModal() {
    this.safeUpdate(() => {
      this.modalOpen = false;
      this.editing = null;
      this.form.reset();
      this.imageFile = null;
      this.previewImage = null;
    });
  }

  onImageSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] || null;

    this.safeUpdate(() => {
      this.imageFile = file;
      this.previewImage = null;

      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          this.safeUpdate(() => {
            this.previewImage = String(reader.result);
          });
        };
        reader.readAsDataURL(file);
      }
    });
  }

  removeImage() {
    this.safeUpdate(() => {
      this.imageFile = null;
      this.previewImage = null;
    });
  }

  submit() {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = undefined;

    const value = this.form.value;

    const req$ = this.editing
      ? this.productService.update(this.editing.id, value, this.imageFile)
      : this.productService.create(value, this.imageFile);

    req$.subscribe({
      next: () => {
        this.toast.showSuccess(
          this.editing ? 'Produit mis à jour' : 'Produit créé'
        );

        this.modalOpen = false;
        this.editing = null;
        this.form.reset();
        this.imageFile = null;
        this.previewImage = null;

        this.loadProducts();
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Erreur lors de la sauvegarde.';
        //this.toast.showError(this.error);
      }
    });
  }


  onToggleActive(p: any) {
    this.productService.update(p.id, { is_active: p.is_active }, null).subscribe();
  }

  async deleteProduct(p: any) {
    const ok = await this.confirm.confirm(`Supprimer le produit "${p.name}" ?`);
    if (!ok) return;

    this.productService.delete(p.id).subscribe({
      next: () => {
        this.toast.showSuccess('Produit supprimé');
        this.loadProducts();
      },
      error: (err) => this.toast.showError(err?.error?.message || 'Suppression impossible')
    });
  }


  importFile: File | null = null;

  onImportSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    this.importFile = input.files?.[0] || null;
  }

  importProducts() {
    if (!this.importFile) return;

    this.productService.importExcel(this.importFile).subscribe({
      next: () => {
        this.toast.showSuccess('Produits importés avec succès');
        this.importFile = null;
        this.loadProducts();
      },
      error: err => {
        this.toast.showError(err?.error?.message || 'Erreur import');
      }
    });
  }

}
