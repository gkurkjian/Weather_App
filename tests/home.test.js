// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { shapeForecast } from '@/lib/weatherApi';
import Home from '@/pages/index';
import { jsonResponse, rawForecast } from './fixtures';

const forecastFor = (name) =>
  shapeForecast({ ...rawForecast, location: { ...rawForecast.location, name } });

const suggestions = [
  { id: 1, name: 'Paris', region: 'Ile-de-France', country: 'France' },
  { id: 2, name: 'Paris', region: 'Texas', country: 'USA' },
];

let fetchMock;
const weatherQueries = () =>
  fetchMock.mock.calls
    .map(([url]) => new URL(url, 'http://localhost'))
    .filter((url) => url.pathname === '/api/weather')
    .map((url) => url.searchParams.get('q'));

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  fetchMock = vi.fn(async (url) =>
    url.startsWith('/api/search') ? jsonResponse(suggestions) : jsonResponse(forecastFor('Lisbon'))
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(cleanup);

const input = () => screen.getByRole('combobox');
const cityHeading = (name) => screen.findByRole('heading', { name: `${name}, Portugal` });

describe('Home', () => {
  it('searches, switches units without refetching, and remembers the choice', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Home />);
    await user.type(input(), 'Lisbon{Enter}');
    await cityHeading('Lisbon');
    expect(screen.getByText('14 kph')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: '°F' }));
    expect(screen.getByText('9 mph')).toBeTruthy();
    expect(weatherQueries()).toEqual(['Lisbon']);

    unmount();
    render(<Home />);
    await cityHeading('Lisbon');
    expect(screen.getByText('9 mph')).toBeTruthy();
  });

  it('picks a suggestion with the keyboard', async () => {
    const user = userEvent.setup();
    render(<Home />);
    await user.type(input(), 'paris');
    await screen.findByRole('option', { name: 'Paris, Texas, USA' });
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(weatherQueries()).toEqual(['id:2']);
  });

  it('closes suggestions with Escape and then searches the typed text', async () => {
    const user = userEvent.setup();
    render(<Home />);
    await user.type(input(), 'paris');
    await screen.findAllByRole('option');
    await user.keyboard('{ArrowDown}{Escape}');
    expect(screen.queryByRole('option')).toBeNull();
    await user.keyboard('{Enter}');
    expect(weatherQueries()).toEqual(['paris']);
  });

  it('shows the server error message', async () => {
    fetchMock.mockImplementation(async () => jsonResponse({ error: 'City not found.' }, 404));
    const user = userEvent.setup();
    render(<Home />);
    await user.type(input(), 'zz{Enter}');
    expect((await screen.findByRole('alert')).textContent).toBe('City not found.');
  });

  it('ignores a slow answer to an earlier search', async () => {
    const pending = {};
    fetchMock.mockImplementation((url) => new Promise((resolve) => { pending[url] = resolve; }));
    const user = userEvent.setup();
    render(<Home />);
    await user.type(input(), 'A{Enter}');
    await user.type(input(), 'B{Enter}');
    pending['/api/weather?q=B'](jsonResponse(forecastFor('Second')));
    await cityHeading('Second');
    pending['/api/weather?q=A'](jsonResponse(forecastFor('First')));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.queryByRole('heading', { name: 'First, Portugal' })).toBeNull();
  });

  it('adds and removes a favourite', async () => {
    const user = userEvent.setup();
    render(<Home />);
    await user.type(input(), 'Lisbon{Enter}');
    await user.click(await screen.findByRole('button', { name: 'Favourite Lisbon' }));
    expect(JSON.parse(localStorage.getItem('weather:favourites'))).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Remove Lisbon from favourites' }));
    expect(JSON.parse(localStorage.getItem('weather:favourites'))).toEqual([]);
  });

  it('uses rounded coordinates for location and never stores them', async () => {
    vi.spyOn(console, 'error');
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), {
      geolocation: { getCurrentPosition: (ok) => ok({ coords: { latitude: 38.71667, longitude: -9.13333 } }) },
    }));
    render(<Home />);
    screen.getByRole('button', { name: 'Use my location' }).click();
    await cityHeading('Lisbon');
    expect(weatherQueries()).toEqual(['38.72,-9.13']);
    await waitFor(() => expect(localStorage.getItem('weather:last-city')).toContain('Lisbon, Lisboa, Portugal'));
    expect(JSON.stringify({ ...localStorage })).not.toContain('38.7');
  });

  it('explains when location access is denied', async () => {
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), {
      geolocation: { getCurrentPosition: (ok, fail) => fail({ code: 1 }) },
    }));
    render(<Home />);
    screen.getByRole('button', { name: 'Use my location' }).click();
    expect((await screen.findByRole('alert')).textContent).toContain('Location access is blocked');
  });

  it('survives corrupt saved data', () => {
    localStorage.setItem('weather:recents', '{broken');
    localStorage.setItem('weather:favourites', '[{"name":1}]');
    render(<Home />);
    expect(screen.getByText(/to get started/)).toBeTruthy();
  });
});
