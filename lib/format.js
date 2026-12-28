// Every reading arrives in both units, so switching never needs another request.
export function formatTemp(celsius, fahrenheit, units) {
  const value = Math.round(units === 'f' ? fahrenheit : celsius);
  return `${value === 0 ? 0 : value}°`; // avoids "-0°"
}

export function formatWind(kph, mph, units) {
  return units === 'f' ? `${Math.round(mph)} mph` : `${Math.round(kph)} kph`;
}

// "2026-12-27 7:05" -> "07:05"
export function formatClock(localtime) {
  return localtime.split(' ')[1].padStart(5, '0');
}

// "06:54 PM" -> "18:54". Polar values such as "No sunrise" pass through unchanged.
export function formatAstro(time) {
  const match = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(time ?? '');
  if (!match) return time || '–';
  const hour = (Number(match[1]) % 12) + (match[3] === 'PM' ? 12 : 0);
  return `${String(hour).padStart(2, '0')}:${match[2]}`;
}

// Uses the date as written for the city, whatever the visitor's own time zone is.
export function formatWeekday(date, style = 'long') {
  const day = new Date(`${date.split(' ')[0]}T00:00:00Z`);
  return day.toLocaleDateString('en-GB', { weekday: style, timeZone: 'UTC' });
}

export function formatPrecipitation({ rainChance, snowChance }) {
  return snowChance > rainChance ? `${snowChance}% snow` : `${rainChance}% rain`;
}
