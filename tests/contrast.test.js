import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('styles/globals.css', 'utf8');

const variables = (block) => Object.fromEntries([...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]));

function parse(colour) {
  if (colour.startsWith('#')) return [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16)).concat(1);
  return colour.match(/[\d.]+/g).map(Number);
}

const over = (top, base) => [0, 1, 2].map((i) => top[i] * top[3] + base[i] * (1 - top[3])).concat(1);

const luminance = (rgb) =>
  [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const c = rgb[i] / 255;
    return sum + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  }, 0);

const contrast = (a, b) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

const colours = {
  light: variables(/:root \{([^}]+)\}/.exec(css)[1]),
  dark: variables(/\n\[data-bs-theme='dark'\] \{([^}]+)\}/.exec(css)[1]),
};
const skies = [...css.matchAll(/^(.*\.weather-page\[data-weather.*?) \{(.*)\}$/gm)].map(([, selector, block]) => ({
  selector,
  mode: selector.includes('dark') ? 'dark' : 'light',
  stops: Object.values(variables(block)).map(parse),
}));

describe('text contrast meets WCAG AA (4.5:1)', () => {
  it('finds every background', () => expect(skies).toHaveLength(14));

  it.each(skies)('$selector', ({ mode, stops }) => {
    const c = Object.fromEntries(Object.entries(colours[mode]).map(([name, value]) => [name, parse(value)]));
    for (const sky of stops) {
      const card = over(c.card, sky);
      expect(contrast(c.ink, sky)).toBeGreaterThanOrEqual(4.5);
      for (const text of [c.ink, c.muted, c.accent]) expect(contrast(text, card)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(c['accent-ink'], c.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.ink, c.list)).toBeGreaterThanOrEqual(4.5);
  });
});
