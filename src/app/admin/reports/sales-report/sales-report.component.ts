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
  selector: 'app-sales-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sales-report.component.html',
  styleUrls: ['./sales-report.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SalesReportComponent implements OnInit {

  loading = false;
  error?: string;

  rows: any[] = [];
  summary: any[] = [];

  /* 🔎 filtres */
  filters = {
    from: '',
    to: '',
    point_of_sale_id: null as number | null,
    currency_id: null as number | null,
    seller_id: null as number | null,
  };

  /* 📚 refs */
  pointOfSales: any[] = [];
  currencies: any[] = [];
  sellers: any[] = [];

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
    this.refs.pointOfSales().subscribe(r => { this.pointOfSales = r; this.cdr.markForCheck(); });
    this.refs.currencies().subscribe(r => { this.currencies = r; this.cdr.markForCheck(); });
    this.refs.sellers().subscribe(r => { this.sellers = r; this.cdr.markForCheck(); });
  }

  load(): void {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    this.reports.sales(this.filters).subscribe({
      next: res => {
        this.rows = res.data;
        this.summary = res.summary;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err?.error?.message || 'Erreur chargement ventes';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }
}
