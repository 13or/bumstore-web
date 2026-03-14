import { Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { StockBalance } from '../../core/models/business/stock.model';
import { CreateSalePayload, Sale } from '../../core/models/business/sale.model';
import { ApiHttpService } from '../../core/services/api-http.service';
import { SalesCycleService } from '../../core/services/business/sales-cycle.service';

@Injectable({ providedIn: 'root' })
export class PosSaleService {
  private readonly baseUrl = '/seller/pos';

  constructor(
    private api: ApiHttpService,
    private salesCycleService: SalesCycleService
  ) {}

  products(): Observable<Record<string, unknown>[]> {
    return this.api.get<Record<string, unknown>[]>(`${this.baseUrl}/products`);
  }

  stock(): Observable<StockBalance[]> {
    return this.api.get<StockBalance[]>(`${this.baseUrl}/stock`);
  }

  scanProduct(code: string): Observable<any> {
    const payload = { code, barcode: code, qr_code: code, qrcode: code };

    return this.api.post<any>(`${this.baseUrl}/scan-product`, payload).pipe(
      catchError(() => this.api.get<any>(`${this.baseUrl}/products/scan`, { code })),
      catchError((error) => throwError(() => error))
    );
  }

  createSale(payload: CreateSalePayload): Observable<Sale> {
    return this.salesCycleService.createSellerPosSale(payload).pipe(map((response) => response.data));
  }
}
