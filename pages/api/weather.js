import { createHandler, getForecast } from '@/lib/weatherApi';

export default createHandler(getForecast, 'public, max-age=60, s-maxage=300');
