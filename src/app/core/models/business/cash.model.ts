import { QueryParams } from './common.model';

export type CashRegisterType = 'GENERAL' | 'POS';
export type CashTransactionType = 'IN' | 'OUT';

export interface CashRegister {
  id: number;
  name: string;
  type: CashRegisterType;
  currencyId: number;
  currentBalance: number;
}

export interface CreateCashRegisterPayload {
  name: string;
  type: CashRegisterType;
  currencyId: number;
  posId?: number;
}

export interface CashTransactionPayload {
  type: CashTransactionType;
  amount: number;
  currencyId?: number;
  note?: string;
  reference?: string;
}

export interface CashTransaction {
  id: number;
  cashRegisterId: number;
  type: CashTransactionType;
  amount: number;
  balanceBefore?: number;
  balanceAfter?: number;
  createdAt?: string;
  note?: string;
}

export interface CashReportFilters extends QueryParams {
  cashRegisterId?: number;
  currencyId?: number;
  userId?: number;
}
