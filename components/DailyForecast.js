import { Card, Image } from 'react-bootstrap';
import { formatPrecipitation, formatTemp, formatWeekday } from '@/lib/format';

export default function DailyForecast({ days, units }) {
  if (days.length === 0) return null;

  return (
    <Card as="section" className="glass flex-grow-1" aria-labelledby="daily-title">
      <Card.Body>
        <h3 id="daily-title" className="card-heading">
          {days.length}-day forecast
        </h3>
        <ul className="days">
          {days.map((day, index) => (
            <li key={day.date}>
              <span className="day-name">{index === 0 ? 'Today' : formatWeekday(day.date, 'short')}</span>
              <Image src={day.icon} alt={day.text} title={day.text} width={44} height={44} />
              <span className="muted flex-grow-1">{formatPrecipitation(day)}</span>
              <span>
                <span className="visually-hidden">High </span>
                <strong>{formatTemp(day.maxC, day.maxF, units)}</strong>
                <span className="visually-hidden"> Low </span>
                <span className="muted ms-2">{formatTemp(day.minC, day.minF, units)}</span>
              </span>
            </li>
          ))}
        </ul>
      </Card.Body>
    </Card>
  );
}
