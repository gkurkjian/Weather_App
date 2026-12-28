import { isSameCity } from '@/lib/cities';

export default function SavedCities({ favourites, recents, onSelect, onRemoveFavourite, onRemoveRecent }) {
  const items = [
    ...favourites.map((city) => ({ city, favourite: true })),
    ...recents
      .filter((city) => !favourites.some((item) => isSameCity(item, city)))
      .map((city) => ({ city, favourite: false })),
  ];
  if (items.length === 0) return null;

  return (
    <ul className="chips" aria-label="Saved cities">
      {items.map(({ city, favourite }) => (
        <li key={`${city.name}|${city.region}|${city.country}`} className="chip">
          <button type="button" title={[city.region, city.country].filter(Boolean).join(', ')} onClick={() => onSelect(city.q)}>
            {favourite && <span aria-hidden="true">★ </span>}
            {city.name}
          </button>
          <button
            type="button"
            className="chip-remove"
            aria-label={`Remove ${city.name} from ${favourite ? 'favourites' : 'recent searches'}`}
            onClick={() => (favourite ? onRemoveFavourite(city) : onRemoveRecent(city))}
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}
