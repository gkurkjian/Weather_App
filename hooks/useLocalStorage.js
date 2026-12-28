import { useCallback, useEffect, useState } from 'react';

// Starts with the default so the server and first browser render match, then loads the saved
// value after mounting. `isValid` must be defined outside the component.
export default function useLocalStorage(key, defaultValue, isValid) {
  const [value, setValue] = useState(defaultValue);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(key));
      if (saved !== null && isValid(saved)) setValue(saved);
    } catch {
      // Storage is blocked or the value is corrupt: keep the default.
    }
    setReady(true);
  }, [key, isValid]);

  const save = useCallback(
    (next) => {
      setValue((previous) => {
        const result = typeof next === 'function' ? next(previous) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(result));
        } catch {
          // Still works for this visit.
        }
        return result;
      });
    },
    [key]
  );

  return [value, save, ready];
}
