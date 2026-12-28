// Server only: this file reads the secret API key. Import it from pages/api, never from a component.
const BASE_URL = 'https://api.weatherapi.com/v1';
const TIMEOUT_MS = 8000;
const FORECAST_DAYS = 3;

const UNAVAILABLE = 'The weather service is unavailable right now. Please try again later.';
const UNREACHABLE = 'Could not reach the weather service. Please try again.';

export class WeatherApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'WeatherApiError';
    this.status = status;
  }
}

// Error codes: https://www.weatherapi.com/docs/#intro-error-codes
export function toWeatherApiError(code) {
  if (code === 1006) return new WeatherApiError(404, 'City not found. Check the spelling or try another one.');
  if (code === 1003) return new WeatherApiError(400, 'Please enter a city name.');
  if ([1002, 2006, 2007, 2008, 2009].includes(code)) return new WeatherApiError(503, UNAVAILABLE);
  return new WeatherApiError(502, UNREACHABLE);
}

export async function callWeatherApi(endpoint, params) {
  const key = process.env.WEATHER_API_KEY;
  if (!key) {
    console.error('WEATHER_API_KEY is not set. See .env.example.');
    throw new WeatherApiError(503, UNAVAILABLE);
  }

  let res;
  let data;
  try {
    res = await fetch(`${BASE_URL}/${endpoint}.json?${new URLSearchParams({ key, ...params })}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    data = await res.json();
  } catch (err) {
    console.error(`WeatherAPI ${endpoint} request failed: ${err.name}`);
    throw new WeatherApiError(502, UNREACHABLE);
  }

  if (!res.ok || data.error) {
    const code = data.error?.code;
    const error = toWeatherApiError(code);
    if (error.status >= 500) console.error(`WeatherAPI ${endpoint} error: HTTP ${res.status}, code ${code}`);
    throw error;
  }
  return data;
}

const iconUrl = (icon) => `https:${icon}`;

function shapeHour(hour) {
  return {
    epoch: hour.time_epoch,
    time: hour.time,
    tempC: hour.temp_c,
    tempF: hour.temp_f,
    text: hour.condition.text,
    icon: iconUrl(hour.condition.icon),
  };
}

// Keep only what the UI shows.
export function shapeForecast({ location, current, forecast }) {
  const days = forecast?.forecastday ?? [];
  const astro = days[0]?.astro;

  // The hour in progress started less than 3600 seconds ago.
  const hours = days
    .flatMap((day) => day.hour)
    .filter((hour) => hour.time_epoch > location.localtime_epoch - 3600)
    .slice(0, 24)
    .map(shapeHour);

  return {
    location: {
      name: location.name,
      region: location.region,
      country: location.country,
      localtime: location.localtime,
    },
    current: {
      tempC: current.temp_c,
      tempF: current.temp_f,
      feelsC: current.feelslike_c,
      feelsF: current.feelslike_f,
      humidity: current.humidity,
      windKph: current.wind_kph,
      windMph: current.wind_mph,
      uv: current.uv,
      isDay: current.is_day === 1,
      code: current.condition.code,
      text: current.condition.text,
      icon: iconUrl(current.condition.icon),
      sunrise: astro?.sunrise ?? null,
      sunset: astro?.sunset ?? null,
    },
    hours,
    days: days.map(({ date, day }) => ({
      date,
      maxC: day.maxtemp_c,
      maxF: day.maxtemp_f,
      minC: day.mintemp_c,
      minF: day.mintemp_f,
      rainChance: day.daily_chance_of_rain,
      snowChance: day.daily_chance_of_snow,
      text: day.condition.text,
      icon: iconUrl(day.condition.icon),
    })),
  };
}

export async function getForecast(q) {
  return shapeForecast(await callWeatherApi('forecast', { q, days: String(FORECAST_DAYS) }));
}

export async function searchCities(q) {
  const results = await callWeatherApi('search', { q });
  return results.map(({ id, name, region, country }) => ({ id, name, region, country }));
}

// Shared by both API routes: checks the request, runs the lookup and maps errors to responses.
export function createHandler(lookup, cacheControl) {
  return async function handler(req, res) {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ error: 'Method not allowed.' });
    }

    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    // "auto:ip" would look up the server's own location, not the visitor's.
    if (!q || q.length > 100 || q.toLowerCase().startsWith('auto:')) {
      return res.status(400).json({ error: 'Please enter a valid city name.' });
    }

    try {
      const data = await lookup(q);
      res.setHeader('Cache-Control', cacheControl);
      return res.status(200).json(data);
    } catch (err) {
      if (err instanceof WeatherApiError) return res.status(err.status).json({ error: err.message });
      console.error(err);
      return res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
  };
}
