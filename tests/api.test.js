import { beforeEach, describe, expect, it, vi } from 'vitest';
import searchHandler from '@/pages/api/search';
import weatherHandler from '@/pages/api/weather';
import { jsonResponse, rawForecast } from './fixtures';

async function call(handler, query, method = 'GET') {
  const res = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
  await handler({ method, query }, res);
  return res;
}

const mockFetch = (implementation) => {
  const mock = vi.fn(implementation);
  vi.stubGlobal('fetch', mock);
  return mock;
};

beforeEach(() => {
  vi.stubEnv('WEATHER_API_KEY', 'secret-key');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('/api/weather', () => {
  it('encodes the query and returns only the needed fields', async () => {
    const fetchMock = mockFetch(async () => jsonResponse(rawForecast));
    const res = await call(weatherHandler, { q: ' São Paulo&days=9#x ' });

    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.pathname).toBe('/v1/forecast.json');
    expect(url.searchParams.get('q')).toBe('São Paulo&days=9#x');
    expect(url.searchParams.getAll('days')).toEqual(['3']);
    expect(res.statusCode).toBe(200);
    expect(res.headers['Cache-Control']).toContain('max-age');
    expect(res.body.location).not.toHaveProperty('lat');
    expect(JSON.stringify(res.body)).not.toContain('secret-key');
  });

  it('joins the next 24 hours across midnight, starting with the current hour', async () => {
    mockFetch(async () => jsonResponse(rawForecast));
    const { body } = await call(weatherHandler, { q: 'Lisbon' });
    expect(body.hours).toHaveLength(24);
    expect(body.hours[0].time).toBe('2026-12-27 22:00');
    expect(body.hours[2].time).toBe('2026-12-28 00:00');
    expect(body.days).toHaveLength(3);
  });

  it.each([
    [1006, 400, 404], [2006, 401, 503], [2007, 403, 503], [2008, 403, 503], [9999, 400, 502],
  ])('maps WeatherAPI code %i (HTTP %i) to %i', async (code, upstream, expected) => {
    mockFetch(async () => jsonResponse({ error: { code, message: 'internal detail' } }, upstream));
    const res = await call(weatherHandler, { q: 'x' });
    expect(res.statusCode).toBe(expected);
    expect(res.body.error).not.toContain('internal detail');
    expect(res.headers).not.toHaveProperty('Cache-Control');
  });

  it('returns 502 when WeatherAPI cannot be reached', async () => {
    mockFetch(async () => { throw new TypeError('fetch failed'); });
    expect((await call(weatherHandler, { q: 'x' })).statusCode).toBe(502);
  });

  it('returns 503 without calling WeatherAPI when the key is missing', async () => {
    vi.stubEnv('WEATHER_API_KEY', '');
    const fetchMock = mockFetch();
    expect((await call(weatherHandler, { q: 'x' })).statusCode).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects bad requests', async () => {
    const fetchMock = mockFetch();
    for (const q of [undefined, '  ', ['a', 'b'], 'x'.repeat(101), 'auto:ip']) {
      expect((await call(weatherHandler, { q })).statusCode).toBe(400);
    }
    expect((await call(weatherHandler, { q: 'x' }, 'POST')).statusCode).toBe(405);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('/api/search', () => {
  it('returns the fields needed for suggestions', async () => {
    mockFetch(async () => jsonResponse([{ id: 1, name: 'Paris', region: 'Texas', country: 'USA', lat: 1, url: 'x' }]));
    const res = await call(searchHandler, { q: 'par' });
    expect(res.body).toEqual([{ id: 1, name: 'Paris', region: 'Texas', country: 'USA' }]);
  });
});
