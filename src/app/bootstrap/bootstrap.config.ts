import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { withInterceptors, provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';

import { bootstrapRoutes } from './bootstrap.routes';

export const bootstrapConfig: ApplicationConfig = {
    providers: [
        provideZoneChangeDetection({
            eventCoalescing: true
        }),
        provideRouter(
            bootstrapRoutes,
            withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' })
        ),
    ]
};
