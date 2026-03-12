import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { JournalAccountingService } from './journal-accounting.service';

@Component({
  selector: 'app-journal-accounting',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './journal-accounting.component.html',
  styleUrls: ['./journal-accounting.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class JournalAccountingComponent implements OnInit {

  loading = false;
  error?: string;

  entries: any[] = [];
  meta: any = null;

  /* 🔎 filtres */
  from?: string;
  to?: string;
  currency_id?: number | null;
  ledger_account_id?: number | null;
  point_of_sale_id?: number | null;

  /* ✅ listes affichées */
  currencies: any[] = [];
  ledgerAccounts: any[] = [];
  pointsOfSale: any[] = [];

  constructor(
    private service: JournalAccountingService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const today = new Date().toISOString().substring(0, 10);
    this.from = today;
    this.to = today;

    this.loadFilters();
    this.load();
  }

  /* ================= FILTER DATA ================= */

  loadFilters(): void {
    this.service.currencies().subscribe(res => {
      this.currencies = res;
      this.cdr.markForCheck();
    });

    this.service.ledgerAccounts().subscribe(res => {
      this.ledgerAccounts = res;
      this.cdr.markForCheck();
    });

    this.service.pointsOfSale().subscribe(res => {
      this.pointsOfSale = res;
      this.cdr.markForCheck();
    });
  }

  /* ================= JOURNAL ================= */

  load(page = 1): void {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    const params: any = {
      from: this.from,
      to: this.to,
      currency_id: this.currency_id,
      ledger_account_id: this.ledger_account_id,
      point_of_sale_id: this.point_of_sale_id,
      page
    };

    this.service.list(params).subscribe({
      next: res => {
        this.entries = res.data;
        this.meta = res.meta;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.loading = false;
        this.error = err?.error?.message || 'Erreur chargement journal';
        this.cdr.markForCheck();
      }
    });
  }

  exportExcel(): void {
    this.service.exportExcel({
      from: this.from,
      to: this.to,
      currency_id: this.currency_id,
      ledger_account_id: this.ledger_account_id,
      point_of_sale_id: this.point_of_sale_id,
    }).subscribe();
  }

  exportPdf(): void {
    this.service.exportPdf({
      from: this.from,
      to: this.to,
      currency_id: this.currency_id,
      ledger_account_id: this.ledger_account_id,
      point_of_sale_id: this.point_of_sale_id,
    }).subscribe();
  }
}
