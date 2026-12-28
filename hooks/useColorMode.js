import { useEffect, useState } from 'react';
import useLocalStorage from './useLocalStorage';

const isMode = (value) => value === 'light' || value === 'dark';

// Follows the system preference until the visitor picks a mode.
// pages/_document.js applies the same rule before first paint to avoid a flash.
export default function useColorMode() {
  const [saved, setSaved, ready] = useLocalStorage('weather:theme', null, isMode);
  const [system, setSystem] = useState('light');

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setSystem(query.matches ? 'dark' : 'light');
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const mode = saved ?? system;

  useEffect(() => {
    if (ready) document.documentElement.setAttribute('data-bs-theme', mode);
  }, [mode, ready]);

  return [mode, () => setSaved(mode === 'dark' ? 'light' : 'dark')];
}
