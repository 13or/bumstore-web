import { QueryParams } from './common.model';

export type StockMovementType = 'IN' | 'OUT' | 'TRANSFER' | 'ADJUSTMENT';
export type StockMovementStatus = 'DRAFT' | 'POSTED' | 'CANCELLED';

export interface StockMovementLine {
  productId: number;
  quantity: number;
  unitCost?: number;
  note?: string;
}

export interface StockMovement {
  id: number;
  movementType: StockMovementType;
  status: StockMovementStatus;
  sourceDepotId?: number;
  destinationDepotId?: number;
  sourcePosId?: number;
  destinationPosId?: number;
  createdAt?: string;
  postedAt?: string;
  lines: StockMovementLine[];
}

export interface CreateStockMovementPayload {
  movementType: StockMovementType;
  sourceDepotId?: number;
  destinationDepotId?: number;
  sourcePosId?: number;
  destinationPosId?: number;
  note?: string;
  lines: StockMovementLine[];
}

export interface StockBalance {
  productId: number;
  productName: string;
  depotId?: number;
  posId?: number;
  quantity: number;
  minQuantity?: number;
}

export interface StockBalanceFilters extends QueryParams {
  depotId?: number;
  posId?: number;
  productId?: number;
  belowMinOnly?: boolean;
}
