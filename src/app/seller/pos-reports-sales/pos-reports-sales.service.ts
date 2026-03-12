import { Injectable } from '@angular/core';
import { ApiHttpService } from '../../core/services/api-http.service';

@Injectable({ providedIn: 'root' })
export class PosReportsSalesService {

  private baseUrl = '/seller/pos';

  constructor(private api: ApiHttpService) {}

  report(from: string, to: string) {
    const query = `from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;
    return this.api.get(`${this.baseUrl}/reports/sales?${query}`);
  }
}
