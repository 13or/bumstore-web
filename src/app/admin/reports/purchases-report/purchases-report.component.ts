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
  selector: 'app-purchases-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './purchases-report.component.html',
  styleUrls: ['./purchases-report.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PurchasesReportComponent implements OnInit {

  loading = false;
  error?: string;

  rows: any[] = [];
  summary: any[] = [];

  currentPage = 1;
  pageSize = 10;

  filters = {
    from: '',
    to: '',
    depot_id: null as number | null,
    supplier_id: null as number | null,
    currency_id: null as number | null,
    status: null as string | null,
  };

  depots: any[] = [];
  suppliers: any[] = [];
  currencies: any[] = [];

  constructor(
    private reports: ReportsService,
    private refs: ReportsRefsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const today = new Date().toISOString().substring(0, 10);
    this.filters.from = today;
    this.filters.to = today;

    this.loadRefs();
    this.load();
  }

  loadRefs(): void {
    this.refs.depots().subscribe(r => { this.depots = r; this.cdr.markForCheck(); });
    this.refs.suppliers().subscribe(r => { this.suppliers = r; this.cdr.markForCheck(); });
    this.refs.currencies().subscribe(r => { this.currencies = r; this.cdr.markForCheck(); });
  }

  load(): void {
    this.loading = true;
    this.error = undefined;
    this.currentPage = 1;
    this.cdr.markForCheck();

    this.reports.purchases(this.filters).subscribe({
      next: res => {
        this.rows = res.data;
        this.summary = res.summary;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err?.error?.message || 'Erreur chargement achats';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.rows.length / this.pageSize));
  }

  get pagedRows(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.rows.slice(start, start + this.pageSize);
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
