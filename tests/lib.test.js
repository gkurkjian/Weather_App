import { describe, expect, it } from 'vitest';
import { addRecent, isCityList, toggleCity } from '@/lib/cities';
import { formatAstro, formatClock, formatPrecipitation, formatTemp, formatWeekday, formatWind } from '@/lib/format';
import { getWeatherTheme } from '@/lib/theme';

const city = (name, region = '') => ({ name, region, country: 'X', q: name });

describe('format', () => {
  it('formats temperature and wind in the chosen units', () => {
    expect(formatTemp(24.4, 75.9, 'c')).toBe('24°');
    expect(formatTemp(24.4, 75.9, 'f')).toBe('76°');
    expect(formatTemp(-0.3, 31.5, 'c')).toBe('0°');
    expect(formatWind(14.4, 8.9, 'c')).toBe('14 kph');
    expect(formatWind(14.4, 8.9, 'f')).toBe('9 mph');
  });

  it('formats times and dates', () => {
    expect(formatClock('2026-12-27 7:05')).toBe('07:05');
    expect(formatAstro('06:54 PM')).toBe('18:54');
    expect(formatAstro('12:10 AM')).toBe('00:10');
    expect(formatAstro('12:10 PM')).toBe('12:10');
    expect(formatAstro('No sunrise')).toBe('No sunrise');
    expect(formatAstro(null)).toBe('–');
    expect(formatWeekday('2026-12-27 23:59')).toBe('Sunday');
  });

  it('says snow when snow is more likely than rain', () => {
    expect(formatPrecipitation({ rainChance: 10, snowChance: 80 })).toBe('80% snow');
    expect(formatPrecipitation({ rainChance: 0, snowChance: 0 })).toBe('0% rain');
  });
});

describe('getWeatherTheme', () => {
  it.each([
    [1000, 'clear'], [1003, 'cloudy'], [1135, 'fog'], [1240, 'rain'], [1225, 'snow'], [1276, 'storm'], [9999, 'cloudy'],
  ])('maps %i to %s', (code, theme) => expect(getWeatherTheme(code)).toBe(theme));
});

describe('cities', () => {
  it('keeps the five latest recents without duplicates', () => {
    const recents = ['a', 'b', 'c', 'd', 'e'].map((name) => city(name));
    expect(addRecent(recents, city('c')).map((c) => c.name)).toEqual(['c', 'a', 'b', 'd', 'e']);
    expect(addRecent(recents, city('f')).map((c) => c.name)).toEqual(['f', 'a', 'b', 'c', 'd']);
  });

  it('treats cities with the same name in different regions as different', () => {
    const favourites = toggleCity([city('Paris', 'Texas')], city('Paris', 'Ile-de-France'));
    expect(favourites).toHaveLength(2);
    expect(toggleCity(favourites, city('Paris', 'Texas'))).toHaveLength(1);
  });

  it('rejects corrupt saved data', () => {
    expect(isCityList([{ name: 'Paris' }])).toBe(false);
    expect(isCityList([null])).toBe(false);
    expect(isCityList('Paris')).toBe(false);
  });
});
