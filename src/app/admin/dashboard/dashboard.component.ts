import {
  Component,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from './dashboard.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent implements OnInit {

  loading = false;
  error?: string;

  kpi = {
    sales: 0,
    purchases: 0,
    cashNet: 0,
    stockAlerts: 0
  };

  cashSummary: any[] = [];
  salesSummary: any[] = [];

  constructor(
    private dashboard: DashboardService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const today = new Date().toISOString().substring(0, 10);

    this.loading = true;
    this.cdr.markForCheck();

    /* 📊 VENTES */
    this.dashboard.salesSummary({ from: today, to: today }).subscribe(res => {
      this.kpi.sales = res.summary?.reduce((s: number, r: any) => s + r.total_amount, 0) || 0;
      this.salesSummary = res.summary || [];
      this.cdr.markForCheck();
    });

    /* 📦 ACHATS */
    this.dashboard.purchasesSummary({ from: today, to: today }).subscribe(res => {
      this.kpi.purchases = res.summary?.reduce((s: number, r: any) => s + r.total_amount, 0) || 0;
      this.cdr.markForCheck();
    });

    /* 💰 CAISSE */
    this.dashboard.cashSummary({ from: today, to: today }).subscribe(res => {
      this.cashSummary = res.summary || [];
      this.kpi.cashNet = this.cashSummary.reduce((s, r) => s + r.net, 0);
      this.cdr.markForCheck();
    });

    this.loading = false;
    this.cdr.markForCheck();
  }
}
