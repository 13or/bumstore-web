export interface ApiEnvelope<T> {
  timeStamp?: string;
  statusCode?: number;
  status?: string;
  message?: string;
  data: T;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  perPage: number;
  total: number;
}

export interface QueryParams {
  page?: number;
  perPage?: number;
  search?: string;
  startDate?: string;
  endDate?: string;
  [key: string]: string | number | boolean | null | undefined;
}
