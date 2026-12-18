import { describe, expect, it } from 'vitest';
import { t } from '../src/lib/i18n';

const strings = {
  hello: 'Hello',
  greet: 'Hi {name}',
  twice: '{x} and {x}',
  moves: '{n} moves',
  mixed: '{a} {b}',
};

describe('t', () => {
  it('looks up a plain key', () => expect(t(strings, 'hello')).toBe('Hello'));
  it('returns the key when missing', () => expect(t(strings, 'nope')).toBe('nope'));
  it('replaces a placeholder', () => expect(t(strings, 'greet', { name: 'Ann' })).toBe('Hi Ann'));
  it('replaces a repeated placeholder', () =>
    expect(t(strings, 'twice', { x: 'a' })).toBe('a and a'));
  it('accepts numbers', () => expect(t(strings, 'moves', { n: 3 })).toBe('3 moves'));
  it('leaves unknown placeholders', () => expect(t(strings, 'mixed', { a: 1 })).toBe('1 {b}'));
});
