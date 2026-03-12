import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouteLoadingService } from '../../../core/services/route-loading.service';

@Component({
  selector: 'app-route-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="route-loader" *ngIf="loader.isNavigating()">
      <div class="route-loader-bar"></div>
    </div>
  `,
  styleUrls: ['./route-loader.component.scss']
})
export class RouteLoaderComponent {
  loader = inject(RouteLoadingService);
}
