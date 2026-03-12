import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../../../core/interceptors/loading.interceptor';

@Component({
  selector: 'app-global-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="loader-overlay" *ngIf="loader.isLoading()">
      <div class="spinner"></div>
    </div>
  `,
  styleUrls: ['./global-loader.component.scss']
})
export class GlobalLoaderComponent {
  loader = inject(LoadingService);
}
