// shared/toast/toast.service.ts
import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
  duration: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {

  private id = 0;
  private toasts$ = new BehaviorSubject<Toast[]>([]);
  readonly stream$ = this.toasts$.asObservable();

  constructor(private zone: NgZone) {}

  private emit(toast: Toast) {
    this.zone.run(() => {
      this.toasts$.next([...this.toasts$.value, toast]);

      setTimeout(() => {
        this.remove(toast.id);
      }, toast.duration);
    });
  }

  show(message: string, type: ToastType = 'info', duration = 3000) {
    this.emit({
      id: ++this.id,
      message,
      type,
      duration
    });
  }

  success(msg: string) { this.show(msg, 'success'); }
  error(msg: string)   { this.show(msg, 'error', 4000); }
  warning(msg: string) { this.show(msg, 'warning'); }
  info(msg: string)    { this.show(msg, 'info'); }

  remove(id: number) {
    this.zone.run(() => {
      this.toasts$.next(this.toasts$.value.filter(t => t.id !== id));
    });
  }
}
