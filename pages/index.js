import { useCallback, useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import { Alert, Button, ButtonGroup, Col, Container, Row } from 'react-bootstrap';
import DailyForecast from '@/components/DailyForecast';
import HourlyForecast from '@/components/HourlyForecast';
import SavedCities from '@/components/SavedCities';
import SearchBar from '@/components/SearchBar';
import WeatherCard from '@/components/WeatherCard';
import WeatherPlaceholder from '@/components/WeatherPlaceholder';
import useColorMode from '@/hooks/useColorMode';
import useLocalStorage from '@/hooks/useLocalStorage';
import { addRecent, isCity, isCityList, isSameCity, removeCity, toggleCity } from '@/lib/cities';
import { getWeatherTheme } from '@/lib/theme';

const GENERIC_ERROR = 'Something went wrong. Please try again.';
const NO_CITIES = [];
const isUnit = (value) => value === 'c' || value === 'f';

export default function Home() {
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState(null);

  const [mode, toggleMode] = useColorMode();
  const [units, setUnits] = useLocalStorage('weather:units', 'c', isUnit);
  const [favourites, setFavourites] = useLocalStorage('weather:favourites', NO_CITIES, isCityList);
  const [recents, setRecents] = useLocalStorage('weather:recents', NO_CITIES, isCityList);
  const [lastCity, setLastCity, lastCityReady] = useLocalStorage('weather:last-city', null, isCity);

  // Each new action takes the next number; answers to older actions are ignored.
  const latestRequest = useRef(0);
  const restored = useRef(false);

  const loadWeather = useCallback(
    async (q, { fromLocation = false } = {}) => {
      const request = ++latestRequest.current;
      setLocating(false);
      setLoading(true);
      setError(null);
      setWeather(null);

      try {
        const res = await fetch(`/api/weather?${new URLSearchParams({ q })}`);
        const data = await res.json().catch(() => null);
        if (request !== latestRequest.current) return;
        if (!res.ok || !data) {
          setError(data?.error ?? GENERIC_ERROR);
          return;
        }

        const { name, region, country } = data.location;
        // Coordinates are never stored: a located city is saved by its name.
        const savedQuery = fromLocation ? [name, region, country].filter(Boolean).join(', ') : q;
        const found = { name, region, country, q: savedQuery };
        setWeather(data);
        setCity(found);
        setLastCity(found);
        setRecents((items) => addRecent(items, found));
      } catch {
        if (request === latestRequest.current) setError('Could not connect. Check your internet connection.');
      } finally {
        if (request === latestRequest.current) setLoading(false);
      }
    },
    [setLastCity, setRecents]
  );

  // Reopen the last city once, after the saved settings have loaded.
  useEffect(() => {
    if (!lastCityReady || restored.current) return;
    restored.current = true;
    if (lastCity && latestRequest.current === 0) loadWeather(lastCity.q);
  }, [lastCityReady, lastCity, loadWeather]);

  const handleLocate = () => {
    if (!navigator.geolocation) {
      setError('Your browser does not support location. Search for a city instead.');
      return;
    }

    const request = ++latestRequest.current;
    setLoading(false);
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request !== latestRequest.current) return;
        // Two decimals is about 1 km: enough for weather, without sending an exact position.
        loadWeather(`${coords.latitude.toFixed(2)},${coords.longitude.toFixed(2)}`, { fromLocation: true });
      },
      (err) => {
        if (request !== latestRequest.current) return;
        setLocating(false);
        setError(
          err.code === 1
            ? 'Location access is blocked. Allow it in your browser, or search for a city.'
            : 'Could not find your location. Search for a city instead.'
        );
      },
      { timeout: 10000, maximumAge: 300000 }
    );
  };

  const handleReset = () => {
    latestRequest.current++;
    setWeather(null);
    setError(null);
    setLoading(false);
    setLocating(false);
    setLastCity(null);
  };

  const theme = weather ? getWeatherTheme(weather.current.code) : 'clear';
  const time = weather && !weather.current.isDay ? 'night' : 'day';
  const otherMode = mode === 'dark' ? 'light' : 'dark';

  return (
    <>
      <Head>
        <title>{weather ? `${weather.location.name} weather | Weather App` : 'Weather App'}</title>
        <meta name="description" content="Current weather, hourly and 3-day forecasts for any city." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="weather-page" data-weather={theme} data-time={time}>
        <Container className="page-content">
          <header className="d-flex justify-content-between align-items-center gap-2 mb-4">
            <h1 className="mb-0">
              <button type="button" className="brand" onClick={handleReset}>
                Weather App
              </button>
            </h1>
            <div className="d-flex gap-2">
              <ButtonGroup className="unit-switch" aria-label="Units">
                {['c', 'f'].map((unit) => (
                  <Button key={unit} size="sm" active={units === unit} aria-pressed={units === unit} onClick={() => setUnits(unit)}>
                    °{unit.toUpperCase()}
                  </Button>
                ))}
              </ButtonGroup>
              <Button size="sm" className="glass-button" aria-label={`Switch to ${otherMode} mode`} onClick={toggleMode}>
                {mode === 'dark' ? 'Dark' : 'Light'}
              </Button>
            </div>
          </header>

          <main>
            {!weather && !loading && !error && (
              <p className="empty-state">Search for a city or use your location to get started 🌍</p>
            )}

            <SearchBar onSearch={loadWeather} onLocate={handleLocate} locating={locating} />
            <SavedCities
              favourites={favourites}
              recents={recents}
              onSelect={loadWeather}
              onRemoveFavourite={(item) => setFavourites((items) => removeCity(items, item))}
              onRemoveRecent={(item) => setRecents((items) => removeCity(items, item))}
            />

            {error && (
              <Alert variant="danger" className="text-center">
                {error}
              </Alert>
            )}

            {loading && <WeatherPlaceholder />}

            {weather && (
              <Row className="g-3 animate__animated animate__fadeIn">
                <Col lg={4}>
                  <WeatherCard
                    data={weather}
                    units={units}
                    isFavourite={favourites.some((item) => isSameCity(item, city))}
                    onToggleFavourite={() => setFavourites((items) => toggleCity(items, city))}
                  />
                </Col>
                <Col lg={8} className="d-flex flex-column gap-3">
                  <HourlyForecast hours={weather.hours} current={weather.current} units={units} />
                  <DailyForecast days={weather.days} units={units} />
                </Col>
              </Row>
            )}
          </main>

          <footer className="page-footer">
            Built by <a href="https://geostacklabs.com" target="_blank" rel="noopener noreferrer">GeoStackLabs.com</a> · Powered by{' '}
            <a href="https://www.weatherapi.com/" target="_blank" rel="noopener noreferrer">
              WeatherAPI.com
            </a>
          </footer>
        </Container>
      </div>
    </>
  );
}
