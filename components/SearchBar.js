import { useEffect, useState } from 'react';
import { Button, Form, Spinner } from 'react-bootstrap';

const MIN_CHARS = 3;
const DEBOUNCE_MS = 300;

const cityLabel = ({ name, region, country }) => [name, region, country].filter(Boolean).join(', ');

export default function SearchBar({ onSearch, onLocate, locating }) {
  const [text, setText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const q = text.trim();
    setSuggestions([]);
    setActive(-1);
    if (q.length < MIN_CHARS) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?${new URLSearchParams({ q })}`, { signal: controller.signal });
        if (!res.ok) return;
        const cities = await res.json();
        if (!controller.signal.aborted) setSuggestions(cities);
      } catch {
        // Suggestions are optional: searching still works without them.
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text]);

  const showList = open && suggestions.length > 0;

  const search = (q) => {
    onSearch(q);
    setText('');
    setOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (showList && active >= 0) search(`id:${suggestions[active].id}`);
    else if (text.trim()) search(text.trim());
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && suggestions.length > 0) {
      e.preventDefault();
      setOpen(true);
      const count = suggestions.length;
      if (e.key === 'ArrowDown') setActive((active + 1) % count);
      else setActive(active <= 0 ? count - 1 : active - 1);
    }
  };

  return (
    <Form onSubmit={handleSubmit} className="search-form" role="search">
      <div className="search-field">
        <Form.Control
          type="text"
          name="city"
          value={text}
          maxLength={100}
          placeholder="Search for a city"
          autoComplete="off"
          role="combobox"
          aria-label="City"
          aria-autocomplete="list"
          aria-expanded={showList}
          aria-controls="city-suggestions"
          aria-activedescendant={showList && active >= 0 ? `city-option-${active}` : undefined}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={handleKeyDown}
        />
        <ul id="city-suggestions" role="listbox" aria-label="City suggestions" className="suggestions" hidden={!showList}>
          {suggestions.map((city, index) => (
            <li
              key={city.id}
              id={`city-option-${index}`}
              role="option"
              aria-selected={index === active}
              // Keeps focus in the input, so blur doesn't close the list before the click lands.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => search(`id:${city.id}`)}
            >
              {cityLabel(city)}
            </li>
          ))}
        </ul>
      </div>
      <Button className="glass-button" onClick={onLocate} disabled={locating} aria-label="Use my location">
        {locating ? (
          <Spinner size="sm" aria-hidden="true" />
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="6" />
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
          </svg>
        )}
        <span className="d-none d-md-inline ms-2">My location</span>
      </Button>
      <Button type="submit" className="accent-button">
        Search
      </Button>
    </Form>
  );
}
