import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ReportingFilters } from '../../core/models/business/report.model';
import { OperationsReportingService } from '../../core/services/business/operations-reporting.service';

export interface ReportResponse {
  data: any[];
  summary: any;
}

@Injectable({ providedIn: 'root' })
export class ReportsService {
  constructor(private reportingService: OperationsReportingService) {}

  sales(params: ReportingFilters): Observable<ReportResponse> {
    return this.reportingService.sales(params).pipe(map((response: unknown) => this.normalizeReportResponse(response)));
  }

  purchases(params: ReportingFilters): Observable<ReportResponse> {
    return this.reportingService.purchases(params).pipe(map((response: unknown) => this.normalizeReportResponse(response)));
  }

  cash(params: ReportingFilters): Observable<ReportResponse> {
    return this.reportingService.cash(params).pipe(map((response: unknown) => this.normalizeReportResponse(response)));
  }

  stockDepot(params: ReportingFilters): Observable<ReportResponse> {
    return this.reportingService.stockDepot(params).pipe(map((response: unknown) => this.normalizeReportResponse(response)));
  }

  stockPos(params: ReportingFilters): Observable<ReportResponse> {
    return this.reportingService.stockPos(params).pipe(map((response: unknown) => this.normalizeReportResponse(response)));
  }

  private normalizeReportResponse(response: unknown): ReportResponse {
    if (Array.isArray(response)) {
      return { data: response, summary: {} };
    }

    const payload = (response ?? {}) as Record<string, any>;

    if (Array.isArray(payload['data'])) {
      return {
        data: payload['data'],
        summary: payload['summary'] ?? {}
      };
    }

    if (payload['data'] && typeof payload['data'] === 'object') {
      return {
        data: Array.isArray((payload['data'] as Record<string, any>)['data']) ? (payload['data'] as Record<string, any>)['data'] : [],
        summary: (payload['data'] as Record<string, any>)['summary'] ?? payload['summary'] ?? {}
      };
    }

    return { data: [], summary: {} };
  }
}
