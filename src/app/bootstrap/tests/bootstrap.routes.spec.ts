import { bootstrapRoutes } from '../bootstrap.routes';

describe('BootstrapRoutes', () => {
    it('should have a root route', () => {
        const rootRoute = bootstrapRoutes.find(r => r.path === '');
        expect(rootRoute).toBeDefined();
    });

    it('should have a wildcard redirect route', () => {
        const wildcardRoute = bootstrapRoutes.find(r => r.path === '**');
        expect(wildcardRoute).toBeDefined();
        expect(wildcardRoute?.redirectTo).toBe('');
    });

    it('should have exactly 2 routes', () => {
        expect(bootstrapRoutes.length).toBe(2);
    });
});
