import { describe, it, expect } from 'vitest';
import { stringToColour } from '../src/lib/helpers';

describe('stringToColour', () => {
  const names = ['Novice', 'Squire', 'Knight', 'Mage', 'Archmage'];

  it('gives a stable six-digit colour, dark enough for white text', () => {
    for (const name of names) {
      const colour = stringToColour(name);
      expect(colour).toMatch(/^([0-7][0-9a-f]){3}$/);
      expect(stringToColour(name)).toBe(colour);
    }
  });

  it('gives each level name its own colour', () => {
    expect(new Set(names.map(stringToColour)).size).toBe(names.length);
  });
});
