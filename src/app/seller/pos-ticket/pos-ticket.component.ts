import {
  Component,
  Input,
  OnInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CompanyPublicService } from './company-public.service';

type TicketLine = {
  name: string;
  qty: number;
  unit?: string;
  unit_price: number;
  line_total: number;
};

@Component({
  selector: 'app-pos-ticket',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pos-ticket.component.html',
  styleUrls: ['./pos-ticket.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PosTicketComponent implements OnInit {

  @Input() sale?: any;
  @Input() sellerName?: string;
  @Input() posName?: string;
  @Input() currencyCode?: string;

  company: any = null;
  loadingCompany = false;

  constructor(
    private companyApi: CompanyPublicService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCompany();
  }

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

  /* ================= NORMALISATION ================= */

  get ticket() {
    const s = this.sale || {};
    const items = Array.isArray(s?.items) ? s.items : [];

    return {
      number: s?.number || `SALE-${s?.id ?? ''}`,
      sold_at: s?.sold_at,
      client_name: s?.client_name,
      seller_name: this.sellerName || s?.seller?.name || '',
      pos_name: this.posName || s?.point_of_sale?.name || '',
      currency_code: this.currencyCode || s?.currency?.code || '',
      total_amount: Number(s?.total_amount ?? 0),
      paid_amount: Number(s?.paid_amount ?? 0),
      items: items.map((it: any) => ({
        name: it?.product?.name || '—',
        qty: Number(it?.qty ?? 0),
        unit: it?.unit?.name || '',
        unit_price: Number(it?.unit_price ?? 0),
        line_total: Number(it?.line_total ?? 0),
      }))
    };
  }

  /* ================= PRINT ================= */

  print(): void {
    const html = this.buildPrintableHtml();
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

  private buildPrintableHtml(): string {
    const c = this.company;
    const t = this.ticket;

    const lines = (t.items || []).map((l: TicketLine) => `
      <div class="row">
        <div>
          <div class="name">${this.esc(l.name)}</div>
          <div class="sub">${l.qty} ${this.esc(l.unit)}</div>
        </div>
        <div class="amt">${l.line_total} ${this.esc(t.currency_code)}</div>
      </div>
    `).join('');

    return `
<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<style>
@page { size: 80mm auto; margin: 2mm; }
body {
  font-family: monospace;
  margin: 0;
  color: #000;
}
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

  <div class="row"><span>Ticket</span><span>${this.esc(t.number)}</span></div>
  ${t.pos_name ? `<div class="row"><span>POS</span><span>${this.esc(t.pos_name)}</span></div>` : ''}
  ${t.seller_name ? `<div class="row"><span>Vendeur</span><span>${this.esc(t.seller_name)}</span></div>` : ''}

  <div class="sep"></div>

  ${lines}

  <div class="sep"></div>

  <div class="total">
    <span>TOTAL</span>
    <span>${t.total_amount} ${this.esc(t.currency_code)}</span>
  </div>

  <div class="row"><span>Payé</span><span>${t.paid_amount}</span></div>

  <div class="sep"></div>
  <div class="center" style="font-size:10px">Merci pour votre achat</div>

</div>
</body>
</html>`;
  }
}
