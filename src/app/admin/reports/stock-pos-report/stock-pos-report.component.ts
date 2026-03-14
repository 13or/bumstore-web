import {
  Component,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportsService } from '../reports.service';
import { ReportsRefsService } from '../reports-refs.service';

@Component({
  selector: 'app-stock-pos-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './stock-pos-report.component.html',
  styleUrls: ['./stock-pos-report.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StockPosReportComponent implements OnInit {

  loading = false;
  error?: string;

  rows: any[] = [];
  currentPage = 1;
  pageSize = 10;

  filters = {
    point_of_sale_id: null as number | null,
    below_min: false,
    above_max: false,
    product_name: '' // 🔍 filtre produit
  };

  pointOfSales: any[] = [];

  constructor(
    private reports: ReportsService,
    private refs: ReportsRefsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRefs();
  }

  loadRefs(): void {
    this.refs.pointOfSales().subscribe(res => {
      this.pointOfSales = res;
      if (res.length) {
        this.filters.point_of_sale_id = res[0].id;
        this.load();
      }
      this.cdr.markForCheck();
    });
  }

  load(): void {
    if (!this.filters.point_of_sale_id) return;

    this.loading = true;
    this.error = undefined;
    this.currentPage = 1;
    this.cdr.markForCheck();

    const params = {
      point_of_sale_id: this.filters.point_of_sale_id,
      below_min: this.filters.below_min ? 1 : 0,
      above_max: this.filters.above_max ? 1 : 0
    };

    this.reports.stockPos(params).subscribe({
      next: res => {
        this.rows = Array.isArray(res.data) ? res.data : [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err?.error?.message || 'Erreur chargement stock POS';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  /* ================= UTILS ================= */

  /** 🔤 Normalisation : ignore casse + accents */
  private normalize(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')               // décompose accents
      .replace(/[\u0300-\u036f]/g, '') // supprime accents
      .trim();
  }

  /* ================= FILTRAGE ================= */

  /** 🔍 Filtre produit insensible à la casse + accents */
  get filteredRows(): any[] {
    if (!this.filters.product_name) return this.rows;

    const term = this.normalize(this.filters.product_name);

    return this.rows.filter(r => {
      const name = r.product?.name;
      if (!name) return false;

      return this.normalize(name).includes(term);
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredRows.length / this.pageSize));
  }

  get pagedRows(): any[] {
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }

    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredRows.slice(start, start + this.pageSize);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.cdr.markForCheck();
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  prevPage(): void {
    this.goToPage(this.currentPage - 1);
  }
}
