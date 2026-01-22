import { environmentCommons } from './environment.commons';

export const environment = {
    ...environmentCommons,
    apiUrl: 'https://dev-apiportal.grupov3.com/api/v1',
    production: false,
};
