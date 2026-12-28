export const MAX_RECENTS = 5;

// A saved city is { name, region, country, q }, where q is what finds it again.
export const isSameCity = (a, b) =>
  a.name === b.name && a.region === b.region && a.country === b.country;

export const addRecent = (recents, city) =>
  [city, ...recents.filter((item) => !isSameCity(item, city))].slice(0, MAX_RECENTS);

export const removeCity = (cities, city) => cities.filter((item) => !isSameCity(item, city));

export const toggleCity = (cities, city) =>
  cities.some((item) => isSameCity(item, city)) ? removeCity(cities, city) : [...cities, city];

export const isCity = (value) =>
  Boolean(value) && ['name', 'region', 'country', 'q'].every((field) => typeof value[field] === 'string');

export const isCityList = (value) => Array.isArray(value) && value.every(isCity);
