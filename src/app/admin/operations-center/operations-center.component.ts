import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin, of, timeout } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { KpiSummary, PendingCreditSummary, StockAlertSummary } from '../../core/models/business/report.model';
import { OperationsReportingService } from '../../core/services/business/operations-reporting.service';

@Component({
  selector: 'app-operations-center',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './operations-center.component.html',
  styleUrl: './operations-center.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OperationsCenterComponent implements OnInit {
  loading = false;
  error: string | null = null;

  kpis: KpiSummary | null = null;
  lowStockAlerts: StockAlertSummary[] = [];
  pendingCredits: PendingCreditSummary[] = [];

  constructor(
    private operationsReportingService: OperationsReportingService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.fetchData();
  }

  fetchData(): void {
    this.loading = true;
    this.error = null;
    this.cdr.markForCheck();

    forkJoin({
      kpis: this.operationsReportingService
        .kpis()
        .pipe(timeout(12000), catchError(() => of({ data: this.emptyKpis() }))),
      lowStock: this.operationsReportingService
        .lowStockAlerts()
        .pipe(timeout(12000), catchError(() => of({ data: [] as StockAlertSummary[] }))),
      credits: this.operationsReportingService
        .pendingCredits()
        .pipe(timeout(12000), catchError(() => of({ data: [] as PendingCreditSummary[] })))
    }).subscribe({
      next: (result) => {
        this.kpis = (result.kpis.data as KpiSummary) ?? this.emptyKpis();
        this.lowStockAlerts = (result.lowStock.data as StockAlertSummary[]) ?? [];
        this.pendingCredits = (result.credits.data as PendingCreditSummary[]) ?? [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = 'Impossible de charger les données opérationnelles.';
        this.kpis = this.emptyKpis();
        this.lowStockAlerts = [];
        this.pendingCredits = [];
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  private emptyKpis(): KpiSummary {
    return {
      salesToday: 0,
      salesMonth: 0,
      purchasesToday: 0,
      purchasesMonth: 0,
      receivables: 0,
      payables: 0,
      lowStockProducts: 0
    };
  }
}
