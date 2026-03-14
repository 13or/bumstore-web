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
  sku_number?: string;
  barcode?: string;
  qr_code?: string;
  qrcode?: string;
  code?: string;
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
  scanCode = '';
  selectedCurrencyId: number | null = null;
  selectedCategoryId: number | null = null;
  displayMode: 'list' | 'grid' = 'list';

  rowQtyByProductId: Record<number, number> = {};

  cart: CartLine[] = [];
  form: FormGroup;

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

  loadCatalog(): void {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    this.api.products().subscribe({
      next: (res: any) => {
        this.products = res?.products ?? [];
        this.prices = res?.prices ?? [];

        for (const p of this.products) {
          this.rowQtyByProductId[p.id] = this.rowQtyByProductId[p.id] ?? 1;
        }

        if (this.selectedCurrencyId === null && this.currencyOptions.length > 0) {
          this.selectedCurrencyId = this.currencyOptions[0].id as number;
        }

        this.loading = false;
        this.updatePaidAmount();
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Erreur chargement catalogue';
        console.error(err);
        this.cdr.markForCheck();
      }
    });
  }

  private toNumber(value: any): number {
    const n = Number(value);
    return isNaN(n) ? 0 : n;
  }

  private round(n: number): number {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  private normalizeCode(raw: string): string {
    return (raw || '').trim().toLowerCase();
  }

  get currencyOptions() {
    const map = new Map<number, any>();
    for (const p of this.prices) {
      if (p?.currency?.id) {
        map.set(p.currency.id, p.currency);
      }
    }
    return Array.from(map.values());
  }

  get categoryOptions() {
    const map = new Map<number, { id: number; name: string }>();
    for (const product of this.products) {
      if (product?.category?.id && product?.category?.name) {
        map.set(product.category.id, {
          id: product.category.id,
          name: product.category.name
        });
      }
    }
    return Array.from(map.values());
  }

  get selectedCurrencyCode(): string {
    const cur = this.currencyOptions.find((c) => c.id === this.selectedCurrencyId);
    return cur?.code || '';
  }

  setCurrencyId(value: any): void {
    this.selectedCurrencyId = value === null || value === '' ? null : Number(value);
    this.updatePaidAmount();
    this.cdr.markForCheck();
  }

  resetFilters(): void {
    this.search = '';
    this.selectedCategoryId = null;
    this.cdr.markForCheck();
  }

  setDisplayMode(mode: 'list' | 'grid'): void {
    this.displayMode = mode;
    this.cdr.markForCheck();
  }

  filteredProducts(): PosProduct[] {
    const t = this.search.trim().toLowerCase();

    return this.products.filter((p) => {
      const searchMatch =
        !t ||
        p.name?.toLowerCase().includes(t) ||
        p.sku?.toLowerCase().includes(t) ||
        p.sku_number?.toLowerCase().includes(t) ||
        p.barcode?.toLowerCase().includes(t) ||
        p.qr_code?.toLowerCase().includes(t) ||
        p.qrcode?.toLowerCase().includes(t);
      const categoryMatch =
        this.selectedCategoryId === null || p.category?.id === this.selectedCategoryId;

      return searchMatch && categoryMatch;
    });
  }

  getProductUnitPrice(productId: number): PosPrice | null {
    if (this.selectedCurrencyId === null) {
      return null;
    }

    return (
      this.prices.find(
        (p) => p.product_id === productId && p.currency?.id === this.selectedCurrencyId
      ) ?? null
    );
  }

  getProductStock(product: PosProduct): number {
    return this.toNumber((product as any)?.stock_qty ?? (product as any)?.qty ?? 0);
  }

  updateRowQty(productId: number, value: number | string): void {
    const parsed = Math.max(1, Math.floor(this.toNumber(value) || 1));
    this.rowQtyByProductId[productId] = parsed;
    this.cdr.markForCheck();
  }

  private findProductByCode(code: string): PosProduct | undefined {
    const normalized = this.normalizeCode(code);
    if (!normalized) {
      return undefined;
    }

    return this.products.find((p) => {
      const matches = [p.sku, p.sku_number, p.barcode, p.qr_code, p.qrcode, p.code]
        .filter(Boolean)
        .map((value) => this.normalizeCode(String(value)));

      return matches.includes(normalized);
    });
  }

  private extractScannedProduct(response: any): PosProduct | undefined {
    const candidate = response?.data?.product || response?.product || response?.data || response;
    if (!candidate || !candidate.id) {
      return undefined;
    }

    return candidate as PosProduct;
  }

  scanAndAddToCart(): void {
    const code = this.scanCode.trim();
    if (!code) {
      this.toast.showError('Veuillez saisir un code SKU / code-barres à scanner.');
      return;
    }

    const addScannedProduct = (product: PosProduct | undefined) => {
      if (!product) {
        this.toast.showError(`Aucun produit trouvé pour le code: ${code}`);
        return;
      }

      const localProduct = this.products.find((p) => p.id === product.id) || product;
      if (!this.products.some((p) => p.id === localProduct.id)) {
        this.products = [localProduct, ...this.products];
        this.rowQtyByProductId[localProduct.id] = this.rowQtyByProductId[localProduct.id] ?? 1;
      }

      this.addProductRowToCart(localProduct);
      this.search = code;
      this.scanCode = '';
      this.cdr.markForCheck();
    };

    const localMatch = this.findProductByCode(code);
    if (localMatch) {
      addScannedProduct(localMatch);
      return;
    }

    this.api.scanProduct(code).subscribe({
      next: (res) => addScannedProduct(this.extractScannedProduct(res)),
      error: (err) => {
        addScannedProduct(this.findProductByCode(code));
        if (!this.findProductByCode(code)) {
          this.toast.showError(err?.error?.message || 'Scan impossible pour ce code produit.');
        }
      }
    });
  }

  addProductRowToCart(product: PosProduct): void {
    const price = this.getProductUnitPrice(product.id);
    if (!price) {
      this.toast.showError('Aucun prix disponible pour cette devise.');
      return;
    }

    const qty = Math.max(1, Math.floor(this.toNumber(this.rowQtyByProductId[product.id] ?? 1)));
    this.addToCart(product, price, qty);
  }

  addToCart(product: PosProduct, price: PosPrice, qtyToAdd = 1): void {
    const unitPrice = this.toNumber(price.price);
    const existing = this.cart.find((l) => l.product.id === product.id);

    if (existing) {
      existing.qty += qtyToAdd;
      existing.line_total = this.round(existing.qty * unitPrice);
    } else {
      this.cart.push({
        product,
        price,
        qty: qtyToAdd,
        line_total: this.round(qtyToAdd * unitPrice)
      });
    }

    this.updatePaidAmount();
    this.cdr.markForCheck();
  }

  inc(line: CartLine): void {
    line.qty++;
    line.line_total = this.round(line.qty * this.toNumber(line.price.price));
    this.updatePaidAmount();
    this.cdr.markForCheck();
  }

  dec(line: CartLine): void {
    line.qty--;

    if (line.qty <= 0) {
      this.cart = this.cart.filter((l) => l !== line);
    } else {
      line.line_total = this.round(line.qty * this.toNumber(line.price.price));
    }

    this.updatePaidAmount();
    this.cdr.markForCheck();
  }

  clearCart(): void {
    this.cart = [];
    this.updatePaidAmount();
    this.cdr.markForCheck();
  }

  get total(): number {
    return this.round(this.cart.reduce((sum, l) => sum + this.toNumber(l.line_total), 0));
  }

  updatePaidAmount(): void {
    this.form.patchValue({ paid_amount: this.total }, { emitEvent: false });
  }

  get canSubmit() {
    return this.cart.length > 0 && !this.loading && this.selectedCurrencyId !== null;
  }

  submitSale(): void {
    if (!this.canSubmit) {
      return;
    }

    const payload = {
      client_name: this.form.getRawValue().client_name || 'Client passager',
      currency_id: this.selectedCurrencyId,
      sale_type: 'NORMAL',
      paid_amount: this.total,
      items: this.cart.map((l) => ({
        product_id: l.product.id,
        unit_id: l.price.unit.id,
        qty: l.qty
      }))
    };

    this.loading = true;
    this.cdr.markForCheck();

    this.api.createSale(payload).subscribe({
      next: (sale) => {
        this.loading = false;
        this.toast.showSuccess(`Vente #${sale.id} enregistrée`);
        this.openTicket(sale);
        this.clearCart();
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.loading = false;
        this.toast.showError(err?.error?.message || 'Erreur vente');
        this.cdr.markForCheck();
      }
    });
  }

  openTicket(sale: any): void {
    this.lastSale = sale;
    this.ticketOpen = true;
    this.cdr.markForCheck();
  }

  closeTicket(): void {
    this.ticketOpen = false;
    this.cdr.markForCheck();
  }
}
