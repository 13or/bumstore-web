import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from '../api-http.service';
import { ApiEnvelope } from '../../models/business/common.model';

export interface AccountingMapping {
  operation: 'cash_in' | 'cash_out' | 'sale_payment' | 'purchase_payment';
  debitAccountCode: string;
  creditAccountCode: string;
}

@Injectable({ providedIn: 'root' })
export class AccountingService {
  constructor(private api: ApiHttpService) {}

  listMappings(): Observable<ApiEnvelope<AccountingMapping[]>> {
    return this.api.get<ApiEnvelope<AccountingMapping[]>>('/admin/accounting/account-map');
  }

  createJournalEntry(payload: Record<string, unknown>): Observable<ApiEnvelope<Record<string, unknown>>> {
    return this.api.post<ApiEnvelope<Record<string, unknown>>>('/admin/accounting/journal-entries', payload);
  }
}
