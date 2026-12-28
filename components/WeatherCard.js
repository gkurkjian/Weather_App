import { Card, Image } from 'react-bootstrap';
import { formatAstro, formatClock, formatTemp, formatWeekday, formatWind } from '@/lib/format';

export default function WeatherCard({ data, units, isFavourite, onToggleFavourite }) {
  const { location, current } = data;

  const stats = [
    ['Humidity', `${current.humidity}%`],
    ['Wind', formatWind(current.windKph, current.windMph, units)],
    ['UV', Math.round(current.uv)],
    ['Sunrise', formatAstro(current.sunrise)],
    ['Sunset', formatAstro(current.sunset)],
  ];

  return (
    <Card as="section" className="glass h-100" aria-label="Current weather">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start gap-2">
          <div>
            <h2 className="h4 fw-bold mb-1">
              {location.name}, {location.country}
            </h2>
            <p className="muted mb-0">
              {location.region && location.region !== location.name && `${location.region} · `}
              {formatWeekday(location.localtime)}, {formatClock(location.localtime)}
            </p>
          </div>
          <button
            type="button"
            className="star"
            aria-pressed={isFavourite}
            aria-label={`Favourite ${location.name}`}
            onClick={onToggleFavourite}
          >
            {isFavourite ? '★' : '☆'}
          </button>
        </div>

        <div className="d-flex justify-content-between align-items-center">
          <span className="temperature">{formatTemp(current.tempC, current.tempF, units)}</span>
          <Image src={current.icon.replace('64x64', '128x128')} alt="" width={104} height={104} />
        </div>

        <p className="fs-5 fw-semibold mb-0">{current.text}</p>
        <p className="muted">Feels like {formatTemp(current.feelsC, current.feelsF, units)}</p>

        <dl className="stats">
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </Card.Body>
    </Card>
  );
}
