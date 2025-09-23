import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';
import {provideTanStackQuery, QueryClient} from "@tanstack/angular-query-experimental";
import {withDevtools} from "@tanstack/angular-query-experimental/devtools";

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideHttpClient(),
    provideTanStackQuery(new QueryClient(), withDevtools())
  ]
};
