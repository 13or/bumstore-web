import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PosProductsService } from './pos-products.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-pos-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pos-products.component.html',
  styleUrls: ['./pos-products.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PosProductsComponent implements OnInit {

  loading = false;
  products: any[] = [];
  prices: any[] = [];
  error?: string;

  // filtres
  search = '';
  selectedCategoryId: number | null = null;

  constructor(
    private service: PosProductsService,
    private cdr: ChangeDetectorRef
  ) {}


  private readonly fallbackProductImage = '/assets/images/product.png';
  private readonly apiOrigin = environment.apiUrl
    .replace(/\/api\/v\d+\/?$/, '')
    .replace(/\/api\/?$/, '');

  resolveProductImage(imageUrl?: string | null): string {
    const raw = (imageUrl || '').trim();

    if (!raw) {
      return this.fallbackProductImage;
    }

    if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('data:') || raw.startsWith('blob:')) {
      return raw;
    }

    if (raw.startsWith('/assets/')) {
      return raw;
    }

    if (!this.apiOrigin) {
      return raw.startsWith('/') ? raw : `/${raw}`;
    }

    return raw.startsWith('/') ? `${this.apiOrigin}${raw}` : `${this.apiOrigin}/${raw}`;
  }

  onProductImageError(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (!img) {
      return;
    }

    if (img.src.includes(this.fallbackProductImage)) {
      return;
    }

    img.src = this.fallbackProductImage;
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck(); // 🔥 IMPORTANT

    this.service.getProducts().subscribe({
      next: (res: any) => {
        this.products = res?.products ?? [];
        this.prices = res?.prices ?? [];

        this.loading = false;
        this.cdr.markForCheck(); // 🔥 RAFRAÎCHIT LA VUE
      },
      error: () => {
        this.error = 'Erreur chargement produits';
        this.loading = false;
        this.cdr.markForCheck(); // 🔥
      }
    });
  }

  /* ================= NORMALIZATION ================= */

  private normalize(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* ================= FILTERS ================= */

  get categories(): any[] {
    const map = new Map<number, any>();
    for (const p of this.products) {
      if (p.category) {
        map.set(p.category.id, p.category);
      }
    }
    return Array.from(map.values());
  }

  filteredProducts(): any[] {
    let list = [...this.products];

    const term = this.normalize(this.search);
    if (term) {
      list = list.filter(p => {
        const name = this.normalize(p.name ?? '');
        const sku = this.normalize(p.sku ?? '');
        return name.includes(term) || sku.includes(term);
      });
    }

    if (this.selectedCategoryId) {
      list = list.filter(p => p.category?.id === this.selectedCategoryId);
    }

    return list;
  }

  productPrices(productId: number) {
    return this.prices.filter(p => p.product_id === productId);
  }
}
