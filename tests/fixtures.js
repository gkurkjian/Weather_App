const condition = { text: 'Sunny', icon: '//cdn.weatherapi.com/weather/64x64/day/113.png', code: 1000 };
const DAY = 86400;
const MIDNIGHT = 1798329600; // 2026-12-27 00:00 UTC

const forecastDay = (index) => {
  const date = `2026-12-${27 + index}`;
  return {
    date,
    day: {
      maxtemp_c: 25, maxtemp_f: 77, mintemp_c: 15, mintemp_f: 59,
      daily_chance_of_rain: 10, daily_chance_of_snow: 0, condition,
    },
    astro: { sunrise: '06:52 AM', sunset: '07:31 PM' },
    hour: Array.from({ length: 24 }, (_, hour) => ({
      time_epoch: MIDNIGHT + index * DAY + hour * 3600,
      time: `${date} ${String(hour).padStart(2, '0')}:00`,
      temp_c: hour, temp_f: hour + 32, condition,
    })),
  };
};

// A raw WeatherAPI answer for a city where it is 22:30.
export const rawForecast = {
  location: {
    name: 'Lisbon', region: 'Lisboa', country: 'Portugal', lat: 38.7, lon: -9.1,
    localtime: '2026-12-27 22:30', localtime_epoch: MIDNIGHT + 22.5 * 3600,
  },
  current: {
    temp_c: 24, temp_f: 75.2, feelslike_c: 25, feelslike_f: 77, humidity: 48,
    wind_kph: 14, wind_mph: 8.7, uv: 6, is_day: 1, condition,
  },
  forecast: { forecastday: [0, 1, 2].map(forecastDay) },
};

export const jsonResponse = (body, status = 200) => new Response(JSON.stringify(body), { status });
