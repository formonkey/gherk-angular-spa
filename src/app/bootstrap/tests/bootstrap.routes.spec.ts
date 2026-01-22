import { bootstrapRoutes } from '../bootstrap.routes';

describe('BootstrapRoutes', () => {
    it('should have exactly 1 routes', () => {
        expect(bootstrapRoutes.length).toBe(1);
    });
});
