import {
  Component,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardService } from './dashboard.service';

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent implements OnInit {

  loading = false;
  error?: string;

  /* période */
  from!: string;
  to!: string;

  /* data */
  sales: any[] = [];
  stockRows: any[] = [];

  /* KPIs */
  kpi = {
    salesCount: 0,
    total: 0,
    paid: 0,
    unpaid: 0,
    avgTicket: 0,
    stockAlerts: 0
  };

  /* top produits (simple) */
  topProducts: { name: string; qty: number; amount: number }[] = [];

  constructor(
    private api: DashboardService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const today = new Date().toISOString().substring(0, 10);
    this.from = today;
    this.to = today;

    this.loadAll();
  }

  loadAll(): void {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    // 1) Stock
    this.api.stock().subscribe({
      next: rows => {
        this.stockRows = Array.isArray(rows) ? rows : [];
        this.computeStockAlerts();
        this.cdr.markForCheck();
      },
      error: () => {
        // stock non bloquant
        this.stockRows = [];
        this.cdr.markForCheck();
      }
    });

    // 2) Rapport ventes
    this.api.report({ from: this.from, to: this.to }).subscribe({
      next: rows => {
        this.sales = Array.isArray(rows) ? rows : [];
        this.computeKpis();
        this.computeTopProducts();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.loading = false;
        this.error = err?.error?.message || 'Erreur chargement dashboard vendeur';
        this.cdr.markForCheck();
      }
    });
  }

  refresh(): void {
    this.loadAll();
  }

  /* ================= KPI ================= */

  private computeKpis(): void {
    const sales = this.sales || [];

    const total = sales.reduce((s, x) => s + (Number(x.total_amount) || 0), 0);
    const paid = sales.reduce((s, x) => s + (Number(x.paid_amount) || 0), 0);
    const unpaid = Math.max(0, total - paid);

    const count = sales.length;
    const avg = count ? total / count : 0;

    this.kpi.salesCount = count;
    this.kpi.total = this.round2(total);
    this.kpi.paid = this.round2(paid);
    this.kpi.unpaid = this.round2(unpaid);
    this.kpi.avgTicket = this.round2(avg);
  }

  private computeStockAlerts(): void {
    // alert si qty < min_qty (si ta table stock_balances contient min_qty)
    const rows = this.stockRows || [];
    this.kpi.stockAlerts = rows.filter(r =>
      r?.min_qty != null && Number(r.qty) < Number(r.min_qty)
    ).length;
  }

  /* ================= TOP PRODUITS ================= */

  private computeTopProducts(): void {
    // Basé sur sales.items (tu as items + product + unit dans report())
    const map = new Map<string, { name: string; qty: number; amount: number }>();

    for (const s of this.sales || []) {
      const items = s?.items || [];
      for (const it of items) {
        const name = it?.product?.name || 'Produit';
        const qty = Number(it?.qty) || 0;
        const amount = Number(it?.line_total) || (qty * (Number(it?.unit_price) || 0));

        const key = name.toLowerCase();
        const cur = map.get(key) || { name, qty: 0, amount: 0 };
        cur.qty += qty;
        cur.amount += amount;
        map.set(key, cur);
      }
    }

    this.topProducts = Array.from(map.values())
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 6)
      .map(x => ({ ...x, amount: this.round2(x.amount) }));
  }

  private round2(n: number): number {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }
}
