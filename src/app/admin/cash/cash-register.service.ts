import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiHttpService } from '../../core/services/api-http.service';
import {
  CashRegister,
  CashTransaction,
  CashTransactionPayload,
  CreateCashRegisterPayload
} from '../../core/models/business/cash.model';
import { CashTreasuryService } from '../../core/services/business/cash-treasury.service';

@Injectable({ providedIn: 'root' })
export class CashRegisterService {
  private readonly baseUrl = '/admin/cash-registers';

  constructor(
    private cashTreasuryService: CashTreasuryService,
    private api: ApiHttpService
  ) {}

  list(): Observable<CashRegister[]> {
    return this.cashTreasuryService.listRegisters().pipe(map((response) => response.data ?? []));
  }

  get(id: number): Observable<CashRegister> {
    return this.api.get<CashRegister>(`${this.baseUrl}/${id}`);
  }

  create(payload: CreateCashRegisterPayload): Observable<CashRegister> {
    return this.cashTreasuryService.createRegister(payload).pipe(map((response) => response.data));
  }

  update(id: number, payload: Record<string, unknown>): Observable<unknown> {
    return this.api.put(`${this.baseUrl}/${id}`, payload);
  }

  createTransaction(id: number, payload: CashTransactionPayload): Observable<CashTransaction> {
    return this.cashTreasuryService.addTransaction(id, payload).pipe(map((response) => response.data));
  }
}
