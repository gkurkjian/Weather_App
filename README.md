# Weather App

Current weather, a 24-hour outlook and a 3-day forecast for any city, with a background that changes with the weather. Built with **Next.js**, **React** and **React Bootstrap**, using data from [WeatherAPI.com](https://www.weatherapi.com/).

![The weather app showing a city's current weather and forecast](docs/screenshot.png)

## Features

- **City search with suggestions**, usable by mouse or keyboard, so you can tell Paris, France from Paris, Texas
- **Use my location**, asked for only when you press the button
- **Current conditions:** temperature, feels-like, humidity, wind, UV, sunrise and sunset
- **Hourly and 3-day forecasts** in the city's local time
- **Favourites and recent searches**, with no account needed
- **°C/kph or °F/mph**, switched instantly
- **Weather-themed backgrounds** in light and dark mode
- **Remembers** your units, mode and last city

## How to run

You need Node.js 20.17 or later in the 20.x line, or 22 or later.

1. Clone the repository and open the project folder:
   ```
   git clone https://github.com/gkurkjian/Weather_App.git
   cd Weather_App
   ```
2. Install the dependencies:
   ```
   npm install
   ```
3. Get a free key from [WeatherAPI.com](https://www.weatherapi.com/), then create a file named `.env.local`:
   ```
   WEATHER_API_KEY=your_api_key_here
   ```
4. Start the app and open [http://localhost:3000](http://localhost:3000):
   ```
   npm run dev
   ```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm start` | Runs the production build |
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code style |

## How it works

```
Browser  ->  /api/weather, /api/search  ->  WeatherAPI.com
             (adds the secret key)
```

- **The API key stays on the server.** The browser only talks to the app's own API routes. Never add a `NEXT_PUBLIC_` prefix to the key: that would publish it.
- **Clear errors.** A misspelled city, a service problem and a lost connection each get their own message.
- **Private by design.** Saved cities and settings stay in your browser. Your location is rounded to about 1 km before it is sent, and coordinates are never saved.
- **Accessible.** An automated test checks that text contrast meets WCAG AA on every background.

| Folder | Contents |
| --- | --- |
| `pages/` | The main page and the API routes |
| `components/` | Search bar, weather card, forecasts and saved cities |
| `hooks/` | Saved settings and light/dark mode |
| `lib/` | WeatherAPI access, formatting, themes and city lists |
| `tests/` | Unit, API and page tests |

## Deploying to Vercel

1. Import the repository in [Vercel](https://vercel.com/new).
2. Add an environment variable named `WEATHER_API_KEY` with your key.
3. Deploy.

Visitors' searches count towards your WeatherAPI quota. Responses are cached briefly to reduce this, but there is no rate limiting.

## Credits

Weather data and icons by [WeatherAPI.com](https://www.weatherapi.com/). This project was created as a learning exercise to demonstrate React, Next.js and working with an external API.
