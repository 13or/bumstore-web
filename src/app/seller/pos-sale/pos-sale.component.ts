import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup
} from '@angular/forms';
import { PosSaleService } from './pos-sale.service';
import { ToastService } from '../../core/services/toast.service';
import { PosTicketComponent } from '../pos-ticket/pos-ticket.component';

type PosPrice = {
  id: number;
  product_id: number;
  price: number | string;
  currency: { id: number; code: string };
  unit: { id: number; name: string };
};

type PosProduct = {
  id: number;
  sku: string;
  name: string;
  image_url?: string;
  category?: { id: number; name: string };
};

type CartLine = {
  product: PosProduct;
  price: PosPrice;
  qty: number;
  line_total: number;
};

@Component({
  selector: 'app-pos-sale',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PosTicketComponent],
  templateUrl: './pos-sale.component.html',
  styleUrls: ['./pos-sale.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PosSaleComponent implements OnInit {

  loading = false;
  error?: string;

  products: PosProduct[] = [];
  prices: PosPrice[] = [];

  search = '';
  selectedCurrencyId: number | null = null;

  cart: CartLine[] = [];
  form: FormGroup;

  // Ticket
  lastSale: any = null;
  ticketOpen = false;

  constructor(
    private fb: FormBuilder,
    private api: PosSaleService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      client_name: ['Client passager'],
      paid_amount: [{ value: 0, disabled: true }]
    });
  }

  ngOnInit(): void {
    this.loadCatalog();
  }

  /* ================= LOAD ================= */

  loadCatalog(): void {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck(); // 🔥 IMPORTANT

    this.api.products().subscribe({
      next: (res: any) => {
        this.products = res?.products ?? [];
        this.prices = res?.prices ?? [];

        // devise par défaut (sécurisée)
        if (this.selectedCurrencyId === null && this.currencyOptions.length > 0) {
          const defaultId = this.currencyOptions[0].id as number;

          setTimeout(() => {
            this.selectedCurrencyId = defaultId;
            this.updatePaidAmount();
            this.cdr.markForCheck();
          }, 0);
        }

        this.loading = false;
        this.cdr.markForCheck(); // 🔥 RAFRAÎCHIT LA VUE
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Erreur chargement catalogue';
        console.error(err);
        this.cdr.markForCheck(); // 🔥
      }
    });
  }

  /* ================= HELPERS ================= */

  private toNumber(value: any): number {
    const n = Number(value);
    return isNaN(n) ? 0 : n;
  }

  private round(n: number): number {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  /* ================= FILTER ================= */

  get currencyOptions() {
    const map = new Map<number, any>();
    for (const p of this.prices) {
      if (p?.currency?.id) map.set(p.currency.id, p.currency);
    }
    return Array.from(map.values());
  }

  get selectedCurrencyCode(): string {
    const cur = this.currencyOptions.find(c => c.id === this.selectedCurrencyId);
    return cur?.code || '';
  }

  setCurrencyId(value: any) {
    this.selectedCurrencyId =
      value === null || value === '' ? null : Number(value);
    this.updatePaidAmount();
    this.cdr.markForCheck();
  }

  filteredProducts(): PosProduct[] {
    const t = this.search.trim().toLowerCase();
    if (!t) return this.products;

    return this.products.filter(p =>
      p.name?.toLowerCase().includes(t) ||
      p.sku?.toLowerCase().includes(t)
    );
  }

  productPrices(productId: number): PosPrice[] {
    if (this.selectedCurrencyId === null) return [];

    return this.prices.filter(p =>
      p.product_id === productId &&
      p.currency?.id === this.selectedCurrencyId
    );
  }

  /* ================= CART ================= */

  addToCart(product: PosProduct, price: PosPrice) {
    const unitPrice = this.toNumber(price.price);
    const existing = this.cart.find(l => l.product.id === product.id);

    if (existing) {
      existing.qty++;
      existing.line_total = this.round(existing.qty * unitPrice);
    } else {
      this.cart.push({
        product,
        price,
        qty: 1,
        line_total: this.round(unitPrice)
      });
    }

    this.updatePaidAmount();
    this.cdr.markForCheck();
  }

  inc(line: CartLine) {
    line.qty++;
    line.line_total = this.round(line.qty * this.toNumber(line.price.price));
    this.updatePaidAmount();
    this.cdr.markForCheck();
  }

  dec(line: CartLine) {
    line.qty--;

    if (line.qty <= 0) {
      this.cart = this.cart.filter(l => l !== line);
    } else {
      line.line_total = this.round(line.qty * this.toNumber(line.price.price));
    }

    this.updatePaidAmount();
    this.cdr.markForCheck();
  }

  clearCart() {
    this.cart = [];
    this.updatePaidAmount();
    this.cdr.markForCheck();
  }

  get total(): number {
    return this.round(
      this.cart.reduce((sum, l) =>
        sum + this.toNumber(l.line_total), 0
      )
    );
  }

  updatePaidAmount() {
    this.form.patchValue(
      { paid_amount: this.total },
      { emitEvent: false }
    );
  }

  get canSubmit() {
    return this.cart.length > 0 && !this.loading;
  }

  /* ================= SUBMIT ================= */

  submitSale() {
    if (!this.canSubmit) return;

    const payload = {
      client_name: this.form.getRawValue().client_name || 'Client passager',
      currency_id: this.selectedCurrencyId,
      sale_type: 'NORMAL',
      paid_amount: this.total,
      items: this.cart.map(l => ({
        product_id: l.product.id,
        unit_id: l.price.unit.id,
        qty: l.qty
      }))
    };

    this.loading = true;
    this.cdr.markForCheck(); // 🔥

    this.api.createSale(payload).subscribe({
      next: (sale) => {
        this.loading = false;
        this.toast.showSuccess(`Vente #${sale.id} enregistrée`);
        this.openTicket(sale);
        this.clearCart();
        this.cdr.markForCheck(); // 🔥
      },
      error: (err) => {
        this.loading = false;
        this.toast.showError(err?.error?.message || 'Erreur vente');
        this.cdr.markForCheck(); // 🔥
      }
    });
  }

  /* ================= TICKET ================= */

  openTicket(sale: any) {
    this.lastSale = sale;
    this.ticketOpen = true;
    this.cdr.markForCheck();
  }

  closeTicket() {
    this.ticketOpen = false;
    this.cdr.markForCheck();
  }
}
