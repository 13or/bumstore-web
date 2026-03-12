import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ConfirmService {

  confirm(message: string): Promise<boolean> {
    const result = window.confirm(message);
    return Promise.resolve(result);
  }
}
