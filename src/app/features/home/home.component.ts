import { Component } from '@angular/core';

@Component({
    selector: 'ghk-home',
    template: `
        <div class="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
            <div class="text-center">
                <h1 class="mb-4 text-6xl font-bold text-gray-800">
                    Angular 21 SPA Template
                </h1>
                <p class="mb-8 text-xl text-gray-600">
                    Ready to build amazing applications with NgRx Signals
                </p>
                <div class="flex justify-center gap-4">
                    <a
                        href="https://angular.dev"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="rounded-lg bg-indigo-600 px-6 py-3 
                               text-white transition hover:bg-indigo-700"
                    >
                        Angular Docs
                    </a>
                    <a
                        href="https://ngrx.io/guide/signals"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="rounded-lg border-2 border-indigo-600 px-6 py-3 
                               text-indigo-600 transition hover:bg-indigo-50"
                    >
                        NgRx Signals
                    </a>
                </div>
            </div>
        </div>
    `,
})
export class HomeComponent { }
