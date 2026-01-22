import { Routes } from '@angular/router';

export const bootstrapRoutes: Routes = [
    {
        path: '**',
        redirectTo: '',
        pathMatch: 'full',
    },
];
