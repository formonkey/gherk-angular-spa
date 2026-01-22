module.exports = function (config) {
    config.set({
        basePath: '',
        frameworks: ['jasmine', '@angular-devkit/build-angular'],
        plugins: [
            require('karma-jasmine'),
            require('karma-chrome-launcher'),
            require('karma-jasmine-html-reporter'),
            require('karma-coverage'),
            require('karma-sabarivka-reporter'),
            require('karma-spec-reporter'),
            require('@angular-devkit/build-angular/plugins/karma'),
        ],
        client: {
            clearContext: false,
        },
        coverageReporter: {
            dir: require('path').join(__dirname, './coverage'),
            subdir: '.',
            reporters: [
                { type: 'html' },
                { type: 'text-summary' },
                { type: 'lcov' },
                { type: 'json-summary' }
            ],
            includeAllSources: true,

            include: [
                'src/app/**/*.ts',
                '!src/app/**/*.spec.ts',
                '!src/app/**/tests/**/*.ts',
                '!src/app/**/*.routes.ts',
                '!src/app/**/enums/*.ts',
                '!src/app/**/constants/*.ts',
                '!src/app/**/types/*.ts',
                '!src/app/**/utils/*.ts',
                '!src/app/**/interfaces/*.ts',
                '!src/app/**/*.config.ts',
            ],

            check: {
                global: {
                    statements: 95,
                    branches: 95,
                    functions: 95,
                    lines: 95
                }
            }
        },
        port: 9876,
        colors: true,
        reporters: ['progress', 'kjhtml', 'sabarivka'],
        logLevel: config.LOG_INFO,
        autoWatch: true,
        browsers: ['ChromeHeadless'],
        singleRun: false,
        restartOnFileChange: true,
    });
};

