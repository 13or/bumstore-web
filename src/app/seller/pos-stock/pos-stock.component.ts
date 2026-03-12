import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { PosStockService } from './pos-stock.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-pos-stock',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pos-stock.component.html',
  styleUrls: ['./pos-stock.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PosStockComponent implements OnInit {

  loading = false;
  stock: any[] = [];
  error?: string;

  // 🔎 filtres
  search = '';
  stockLevel: 'ALL' | 'OK' | 'LOW' = 'ALL';

  constructor(
    private service: PosStockService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    this.service.getStock().subscribe({
      next: (res: any[]) => {
        this.stock = Array.isArray(res) ? res : [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = 'Erreur chargement stock';
        this.loading = false;
        this.cdr.markForCheck();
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

  /* ================= FILTER ================= */

  filteredStock(): any[] {
    let list = [...this.stock];

    // 🔍 filtre texte (nom / SKU)
    const term = this.normalize(this.search);
    if (term) {
      list = list.filter(s => {
        const name = this.normalize(s.product?.name ?? '');
        const sku = this.normalize(s.product?.sku ?? '');
        return name.includes(term) || sku.includes(term);
      });
    }

    // ⚠️ filtre niveau stock
    if (this.stockLevel !== 'ALL') {
      list = list.filter(s => {
        const qty = Number(s.qty);
        const min = Number(s.min_qty);
        return this.stockLevel === 'LOW'
          ? qty <= min
          : qty > min;
      });
    }

    return list;
  }

  /* ===== Helpers UI ===== */

  qtyClass(s: any): string {
    const qty = Number(s.qty);
    const min = Number(s.min_qty);

    if (qty <= 0) return 'danger';
    if (qty <= min) return 'warning';
    return 'ok';
  }
}
