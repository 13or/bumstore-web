import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from '../api-http.service';
import { ApiEnvelope } from '../../models/business/common.model';
import {
  CashRegister,
  CashReportFilters,
  CashTransaction,
  CashTransactionPayload,
  CreateCashRegisterPayload
} from '../../models/business/cash.model';

@Injectable({ providedIn: 'root' })
export class CashTreasuryService {
  constructor(private api: ApiHttpService) {}

  listRegisters(): Observable<ApiEnvelope<CashRegister[]>> {
    return this.api.get<ApiEnvelope<CashRegister[]>>('/admin/cash-registers');
  }

  createRegister(payload: CreateCashRegisterPayload): Observable<ApiEnvelope<CashRegister>> {
    return this.api.post<ApiEnvelope<CashRegister>>('/admin/cash-registers', payload);
  }

  addTransaction(registerId: number, payload: CashTransactionPayload): Observable<ApiEnvelope<CashTransaction>> {
    return this.api.post<ApiEnvelope<CashTransaction>>(`/admin/cash-registers/${registerId}/transactions`, payload);
  }

  cashReport(filters?: CashReportFilters): Observable<ApiEnvelope<Record<string, unknown>>> {
    return this.api.get<ApiEnvelope<Record<string, unknown>>>('/admin/reports/cash', filters);
  }
}
