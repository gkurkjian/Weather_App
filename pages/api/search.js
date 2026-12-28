import { createHandler, searchCities } from '@/lib/weatherApi';

export default createHandler(searchCities, 'public, max-age=3600, s-maxage=86400');
