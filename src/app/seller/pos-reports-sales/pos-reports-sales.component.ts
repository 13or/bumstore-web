import {
  Component,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PosReportsSalesService } from './pos-reports-sales.service';
import { CompanyPublicService } from '../pos-ticket/company-public.service';

type TicketLine = {
  name: string;
  qty: number;
  unit?: string;
  unit_price: number;
  line_total: number;
};

@Component({
  selector: 'app-pos-reports-sales',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pos-reports-sales.component.html',
  styleUrls: ['./pos-reports-sales.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PosReportsSalesComponent implements OnInit {

  from!: string;
  to!: string;

  loading = false;
  error?: string;

  salesAll: any[] = [];
  pageSales: any[] = [];

  pageSize = 100;
  currentPage = 1;
  totalPages = 1;

  company: any = null;
  loadingCompany = false;

  constructor(
    private service: PosReportsSalesService,
    private companyApi: CompanyPublicService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCompany();

    const today = new Date().toISOString().substring(0, 10);
    this.from = today;
    this.to = today;

    this.load();
  }

  /* ================= COMPANY ================= */

  private loadCompany(): void {
    this.loadingCompany = true;
    this.cdr.markForCheck();

    this.companyApi.get().subscribe({
      next: (c) => {
        this.company = c;
        this.loadingCompany = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.company = null;
        this.loadingCompany = false;
        this.cdr.markForCheck();
      }
    });
  }

  /* ================= DATA ================= */

  load(): void {
    if (!this.from || !this.to) return;

    this.loading = true;
    this.error = undefined;
    this.salesAll = [];
    this.pageSales = [];
    this.currentPage = 1;
    this.cdr.markForCheck();

    this.service.report(this.from, this.to).subscribe({
      next: (res: any[]) => {
        this.salesAll = Array.isArray(res) ? res : [];
        this.applyPagination();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.loading = false;
        this.error =
          err?.error?.message || 'Erreur lors du chargement du rapport';
        this.cdr.markForCheck();
      }
    });
  }

  /* ================= PAGINATION ================= */

  applyPagination(): void {
    this.totalPages = Math.max(
      1,
      Math.ceil(this.salesAll.length / this.pageSize)
    );

    this.currentPage = Math.min(this.currentPage, this.totalPages);

    const start = (this.currentPage - 1) * this.pageSize;
    this.pageSales = this.salesAll.slice(start, start + this.pageSize);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.applyPagination();
    this.cdr.markForCheck();
  }

  /* ================= TOTALS ================= */

  get totalGeneral(): number {
    return this.salesAll.reduce(
      (sum, s) => sum + Number(s.total_amount || 0),
      0
    );
  }

  get totalPage(): number {
    return this.pageSales.reduce(
      (sum, s) => sum + Number(s.total_amount || 0),
      0
    );
  }

  /* ================= PRINT ================= */

  printSale(sale: any): void {
    const html = this.buildPrintableHtml(sale);
    const w = window.open('', '_blank', 'width=420,height=720');
    if (!w) return;

    w.document.open();
    w.document.write(html);
    w.document.close();

    w.onload = () => {
      w.focus();
      w.print();
      w.close();
    };
  }

  private esc(v: any): string {
    return String(v ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;');
  }

  private buildPrintableHtml(sale: any): string {
    const c = this.company;

    const currency =
      sale?.currency?.code ||
      sale?.currency_code ||
      '';

    const items: TicketLine[] = Array.isArray(sale?.items)
      ? sale.items.map((it: any) => ({
        name: it?.product?.name || '—',
        qty: Number(it?.qty ?? 0),
        unit: it?.unit?.name || '',
        unit_price: Number(it?.unit_price ?? 0),
        line_total: Number(it?.line_total ?? 0),
      }))
      : [];

    const lines = items.map(l => `
      <div class="row">
        <div>
          <div class="name">${this.esc(l.name)}</div>
          <div class="sub">${l.qty} ${this.esc(l.unit)}</div>
        </div>
        <div class="amt">${l.line_total} ${this.esc(currency)}</div>
      </div>
    `).join('');

    return `
<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<style>
@page { size: 80mm auto; margin: 2mm; }
body { font-family: monospace; margin: 0; color: #000; }
.ticket { width: 76mm; }
.center { text-align: center; }
.bold { font-weight: 700; }
.sep { border-top: 1px dashed #000; margin: 6px 0; }
.row { display:flex; justify-content:space-between; font-size:11px; }
.name { font-weight:700; }
.sub { font-size:10px; }
.amt { font-weight:700; white-space:nowrap; }
.total { font-size:12px; font-weight:900; display:flex; justify-content:space-between; }
.logo { max-width: 36mm; margin: 0 auto 6px; display:block; }
</style>
</head>
<body>
<div class="ticket">

  <div class="center">
    ${c?.logo_url ? `<img class="logo" src="${this.esc(c.logo_url)}"/>` : ''}
    <div class="bold">${this.esc(c?.name || 'Entreprise')}</div>
    <div style="font-size:11px">${this.esc(c?.address || '')}</div>
    <div style="font-size:11px">${this.esc(c?.phone || '')}</div>
  </div>

  <div class="sep"></div>

  <div class="row"><span>Ticket</span><span>SALE-${sale.id}</span></div>
  ${sale?.point_of_sale?.name ? `<div class="row"><span>POS</span><span>${this.esc(sale.point_of_sale.name)}</span></div>` : ''}
  ${sale?.seller?.name ? `<div class="row"><span>Vendeur</span><span>${this.esc(sale.seller.name)}</span></div>` : ''}

  <div class="sep"></div>

  ${lines}

  <div class="sep"></div>

  <div class="total">
    <span>TOTAL</span>
    <span>${sale.total_amount} ${this.esc(currency)}</span>
  </div>

  <div class="row"><span>Payé</span><span>${sale.paid_amount} ${this.esc(currency)}</span></div>

  <div class="sep"></div>
  <div class="center" style="font-size:10px">Merci pour votre achat</div>

</div>
</body>
</html>`;
  }
}
