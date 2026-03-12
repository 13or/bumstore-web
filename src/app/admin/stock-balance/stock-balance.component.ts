import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { StockBalanceService } from './stock-balance.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-stock-balance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './stock-balance.component.html',
  styleUrls: ['./stock-balance.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StockBalanceComponent implements OnInit {

  balances: any[] = [];
  pageBalances: any[] = [];

  searchTerm = '';
  currentPage = 1;
  pageSize = 12;
  totalPages = 1;

  loading = false;
  error?: string;

  constructor(
    private stockService: StockBalanceService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  /* ================= DATA ================= */

  load() {
    this.loading = true;
    this.cdr.markForCheck();

    this.stockService.list().subscribe({
      next: res => {
        this.balances = res || [];
        this.applyFilters();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.error = 'Erreur lors du chargement du stock';
        this.cdr.markForCheck();
      }
    });
  }

  /* ================= FILTER / PAGINATION ================= */

  applyFilters() {
    let filtered = [...this.balances];

    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      filtered = filtered.filter(b =>
        b.product?.name?.toLowerCase().includes(t) ||
        b.depot?.name?.toLowerCase().includes(t) ||
        b.point_of_sale?.name?.toLowerCase().includes(t)
      );
    }

    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    this.currentPage = Math.min(this.currentPage, this.totalPages);

    const start = (this.currentPage - 1) * this.pageSize;
    this.pageBalances = filtered.slice(start, start + this.pageSize);
  }

  onSearchChange(v: string) {
    this.searchTerm = v;
    this.currentPage = 1;
    this.applyFilters();
  }

  goToPage(p: number) {
    if (p < 1 || p > this.totalPages) return;
    this.currentPage = p;
    this.applyFilters();
  }

  /* ================= MIN / MAX ================= */

  saveMinMax(b: any) {
    this.stockService.updateMinMax(b.id, {
      id: b.id,
      min_qty: b.min_qty,
      max_qty: b.max_qty
    }).subscribe({
      next: () => {
        this.toast.showSuccess('Seuils stock mis à jour');
      },
      error: () => {
        this.toast.showError('Erreur mise à jour stock');
      }
    });
  }

  /* ================= HELPERS ================= */

  getLocation(b: any): string {
    if (b.depot) return `Dépôt : ${b.depot.name}`;
    if (b.point_of_sale) return `POS : ${b.point_of_sale.name}`;
    return '-';
  }

  getStatus(b: any): 'ok' | 'low' | 'over' {
    if (b.min_qty != null && b.qty < b.min_qty) return 'low';
    if (b.max_qty != null && b.qty > b.max_qty) return 'over';
    return 'ok';
  }

  importFile: File | null = null;

  onImportSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    this.importFile = input.files?.[0] || null;
  }

  importProducts() {
    if (!this.importFile) return;

    this.stockService.importInitStockExcel(this.importFile).subscribe({
      next: () => {
        this.toast.showSuccess('Produits importés avec succès');
        this.importFile = null;
        this.load();
      },
      error: err => {
        this.toast.showError(err?.error?.message || 'Erreur import');
      }
    });
  }
}
