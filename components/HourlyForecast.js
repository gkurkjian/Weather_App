import { Card, Image } from 'react-bootstrap';
import { formatClock, formatTemp } from '@/lib/format';

export default function HourlyForecast({ hours, current, units }) {
  if (hours.length === 0) return null;

  // "Now" shows the live reading, so it always matches the main card.
  const items = [{ ...hours[0], ...current, label: 'Now' }, ...hours.slice(1)];

  return (
    <Card as="section" className="glass" aria-labelledby="hourly-title">
      <Card.Body>
        <h3 id="hourly-title" className="card-heading">
          Next 24 hours
        </h3>
        {/* Focusable so keyboard users can scroll it. */}
        <div className="hours" tabIndex={0} role="group" aria-labelledby="hourly-title">
          {items.map((hour) => (
            <div key={hour.epoch} className="hour">
              <span>{hour.label ?? formatClock(hour.time)}</span>
              <Image src={hour.icon} alt={hour.text} title={hour.text} width={44} height={44} />
              <strong>{formatTemp(hour.tempC, hour.tempF, units)}</strong>
            </div>
          ))}
        </div>
      </Card.Body>
    </Card>
  );
}
