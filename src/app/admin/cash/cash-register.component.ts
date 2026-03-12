import {
  Component,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';
import { CashRegisterService } from './cash-register.service';
import { ApiHttpService } from '../../core/services/api-http.service';

@Component({
  selector: 'app-cash-register',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './cash-register.component.html',
  styleUrls: ['./cash-register.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CashRegisterComponent implements OnInit {

  loading = false;
  error?: string;

  registers: any[] = [];
  selected: any = null;

  txForm!: FormGroup;

  /* 🆕 création caisse */
  createOpen = false;
  createForm!: FormGroup;

  /* 🆕 liste POS */
  pointOfSales: any[] = [];

  constructor(
    private service: CashRegisterService,
    private api: ApiHttpService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.txForm = this.fb.group({
      motif_id: [null, Validators.required],
      currency_id: [null, Validators.required],
      direction: ['IN', Validators.required],
      amount: [null, [Validators.required, Validators.min(0.01)]],
      reference: [''],
      note: ['']
    });

    this.createForm = this.fb.group({
      name: ['', Validators.required],
      type: ['GENERAL', Validators.required],
      point_of_sale_id: [null]
    });

    this.load();
    this.loadPointOfSales();
  }

  /* ================= DATA ================= */

  load(): void {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    this.service.list().subscribe({
      next: res => {
        this.registers = Array.isArray(res) ? res : [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.error = 'Erreur chargement des caisses';
        this.cdr.markForCheck();
      }
    });
  }

  open(register: any): void {
    this.loading = true;
    this.selected = null;
    this.cdr.markForCheck();

    this.service.get(register.id).subscribe({
      next: res => {
        this.selected = res;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.error = 'Erreur chargement caisse';
        this.cdr.markForCheck();
      }
    });
  }

  /* ================= TRANSACTION ================= */

  submitTransaction(): void {
    if (this.txForm.invalid || !this.selected) return;

    this.loading = true;
    this.cdr.markForCheck();

    this.service.createTransaction(this.selected.id, this.txForm.value)
      .subscribe({
        next: () => {
          this.txForm.reset({ direction: 'IN' });
          this.open(this.selected);
        },
        error: err => {
          this.loading = false;
          this.error = err?.error?.message || 'Erreur transaction';
          this.cdr.markForCheck();
        }
      });
  }

  /* ================= 🆕 POS ================= */

  loadPointOfSales(): void {
    this.api.get<any[]>('/admin/points-of-sale').subscribe({
      next: res => {
        this.pointOfSales = Array.isArray(res) ? res : [];
        this.cdr.markForCheck();
      }
    });
  }

  /* ================= 🆕 CAISSE ================= */

  openCreate(): void {
    this.createForm.reset({
      name: '',
      type: 'GENERAL',
      point_of_sale_id: null
    });
    this.createOpen = true;
  }

  closeCreate(): void {
    this.createOpen = false;
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;

    this.loading = true;
    this.cdr.markForCheck();

    this.service.create(this.createForm.value).subscribe({
      next: () => {
        this.createOpen = false;
        this.load();
      },
      error: err => {
        this.loading = false;
        this.error = err?.error?.message || 'Erreur création caisse';
        this.createOpen = false;
        this.cdr.markForCheck();
      }
    });
  }
}
