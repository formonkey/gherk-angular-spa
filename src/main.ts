import '@angular/common/locales/global/en';
import '@angular/common/locales/global/es';

import { provideStore } from '@ngrx/store';
import { provideRouter } from '@angular/router';
import { importProvidersFrom } from '@angular/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { bootstrapApplication } from '@angular/platform-browser';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';

import {
    HttpClient,
    HttpBackend,
    provideHttpClient,
} from '@angular/common/http';

import { bootstrapRoutes } from './app/bootstrap/bootstrap.routes';
import { BootstrapComponent } from './app/bootstrap/bootstrap.component';

export function httpLoaderFactory(handler: HttpBackend) {
    const http = new HttpClient(handler);
    return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

bootstrapApplication(BootstrapComponent, {
    providers: [
        provideRouter(bootstrapRoutes),
        provideHttpClient(),
        provideStore(),
        importProvidersFrom(
            TranslateModule.forRoot({
                defaultLanguage: 'en',
                loader: {
                    provide: TranslateLoader,
                    useFactory: httpLoaderFactory,
                    deps: [HttpBackend]
                }
            })
        )
    ]
}).catch((err) => console.error(err));
