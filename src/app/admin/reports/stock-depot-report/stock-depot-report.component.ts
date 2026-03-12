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
  selector: 'app-stock-depot-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './stock-depot-report.component.html',
  styleUrls: ['./stock-depot-report.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StockDepotReportComponent implements OnInit {

  loading = false;
  error?: string;

  rows: any[] = [];

  filters = {
    depot_id: null as number | null,
    below_min: false,
    above_max: false,
    product_name: '' // 🆕 filtre produit
  };

  depots: any[] = [];

  constructor(
    private reports: ReportsService,
    private refs: ReportsRefsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRefs();
  }

  loadRefs(): void {
    this.refs.depots().subscribe(res => {
      this.depots = res;
      if (res.length) {
        this.filters.depot_id = res[0].id;
        this.load();
      }
      this.cdr.markForCheck();
    });
  }

  load(): void {
    if (!this.filters.depot_id) return;

    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    // ✅ conversion boolean → 1 / 0
    const params = {
      depot_id: this.filters.depot_id,
      below_min: this.filters.below_min ? 1 : 0,
      above_max: this.filters.above_max ? 1 : 0
    };

    this.reports.stockDepot(params).subscribe({
      next: res => {
        this.rows = Array.isArray(res) ? res : [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err?.error?.message || 'Erreur chargement stock dépôt';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  /* ================= UTILS ================= */

  /** Normalise une chaîne : casse + accents */
  private normalize(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  /* ================= FILTRAGE ================= */

  get filteredRows(): any[] {
    if (!this.filters.product_name) return this.rows;

    const term = this.normalize(this.filters.product_name);

    return this.rows.filter(r => {
      const name = r.product?.name;
      if (!name) return false;

      return this.normalize(name).includes(term);
    });
  }
}
