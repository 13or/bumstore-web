import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {

  showSuccess(message: string) {
    this.show(message, 'success');
  }

  showWarning(message: string) {
    this.show(message, 'warning');
  }

  showInfo(message: string) {
    this.show(message, 'info');
  }

  showError(message: string) {
    this.show(message, 'error');
  }

  private show(message: string, type: 'success' | 'error' | 'warning' | 'info') {
    const toast = document.createElement('div');
    toast.className = `app-toast toast-${type}`;
    toast.innerText = message;

    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('visible'), 10);
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
}
