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
  FormGroup,
  Validators
} from '@angular/forms';
import { LedgerAccountService } from './ledger-account.service';

@Component({
  selector: 'app-ledger-account',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './ledger-account.component.html',
  styleUrls: ['./ledger-account.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LedgerAccountComponent implements OnInit {

  loading = false;
  error?: string;

  accounts: any[] = [];

  modalOpen = false;
  editing: any = null;

  form!: FormGroup;

  constructor(
    private service: LedgerAccountService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      type: ['ASSET'],
      is_active: [true]
    });

    this.load();
  }

  /* ================= DATA ================= */

  load(): void {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    this.service.list().subscribe({
      next: res => {
        this.accounts = Array.isArray(res) ? res : [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.error = 'Erreur chargement comptes comptables';
        this.cdr.markForCheck();
      }
    });
  }

  /* ================= MODAL ================= */

  openCreate(): void {
    this.editing = null;
    this.form.reset({
      code: '',
      name: '',
      type: 'ASSET',
      is_active: true
    });
    this.modalOpen = true;
  }

  openEdit(acc: any): void {
    this.editing = acc;
    this.form.patchValue(acc);
    this.modalOpen = true;
  }

  close(): void {
    this.modalOpen = false;
    this.editing = null;
  }

  /* ================= SAVE ================= */

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.cdr.markForCheck();

    const payload = this.form.value;

    const req$ = this.editing
      ? this.service.update(this.editing.id, payload)
      : this.service.create(payload);

    req$.subscribe({
      next: () => {
        this.close();
        this.load();
      },
      error: err => {
        this.loading = false;
        this.error = err?.error?.message || 'Erreur sauvegarde';
        this.cdr.markForCheck();
      }
    });
  }

  toggleActive(acc: any, ev: Event): void {
    const checked = (ev.target as HTMLInputElement).checked;

    this.service.update(acc.id, { is_active: checked }).subscribe({
      next: () => {
        acc.is_active = checked;
        this.cdr.markForCheck();
      },
      error: () => {
        // rollback visuel si erreur
        (ev.target as HTMLInputElement).checked = !checked;
      }
    });
  }


}
