import { describe, it, expect } from 'vitest';
import { stringToColor } from '../src/lib/helpers';

describe('stringToColor', () => {
  const names = ['Novice', 'Squire', 'Knight', 'Mage', 'Archmage'];

  it('gives a stable six-digit color, dark enough for white text', () => {
    for (const name of names) {
      const color = stringToColor(name);
      expect(color).toMatch(/^([0-7][0-9a-f]){3}$/);
      expect(stringToColor(name)).toBe(color);
    }
  });

  it('gives each level name its own color', () => {
    expect(new Set(names.map(stringToColor)).size).toBe(names.length);
  });
});
