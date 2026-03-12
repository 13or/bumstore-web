import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app/app.component';
import { appRoutes } from './app/app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptorFn } from './app/core/interceptors/auth.interceptor';
import {loadingInterceptor} from './app/core/interceptors/loading.interceptor';
import {refreshInterceptor} from './app/core/interceptors/refresh.interceptor';
import {errorInterceptor} from './app/core/interceptors/error.interceptor';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(appRoutes),

    // 🔥 HTTP avec interceptor
    provideHttpClient(
      withInterceptors(
        [
          loadingInterceptor,
          authInterceptorFn,
          refreshInterceptor,
          errorInterceptor,
        ]
      )
    ),
  ]
}).catch(err => console.error(err));
