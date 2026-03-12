export interface HttpResponse<T = any> {
  timeStamp: string;
  statusCode: number;
  status: string;
  message: string;
  data: T;
}
