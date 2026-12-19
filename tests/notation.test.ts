import { describe, it, expect } from 'vitest';
import { castlingRook, cellToSquare, isInBounds, isLightSquare, squareToCell } from '../src/chess';

describe('notation', () => {
  it('round-trips all 64 squares', () => {
    const names = new Set<string>();
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const square = cellToSquare(row, col)!;
        names.add(square);
        expect(squareToCell(square)).toEqual({ row, col });
      }
    }
    expect(names.size).toBe(64);
    expect(cellToSquare(0, 0)).toBe('a8');
    expect(cellToSquare(7, 7)).toBe('h1');
  });

  it.each([
    ['a1', false],
    ['h1', true],
    ['a8', true],
    ['e4', true],
    ['d4', false],
  ] as const)('isLightSquare(%s) is %s', (square, light) => {
    expect(isLightSquare(square)).toBe(light);
  });

  it.each([
    ['g1', { from: 'h1', to: 'f1' }],
    ['c1', { from: 'a1', to: 'd1' }],
    ['g8', { from: 'h8', to: 'f8' }],
    ['c8', { from: 'a8', to: 'd8' }],
  ] as const)('castling king to %s moves the rook %o', (kingTo, rook) => {
    expect(castlingRook(kingTo)).toEqual(rook);
  });

  it.each([
    [-1, 0],
    [0, -1],
    [8, 0],
    [0, 8],
  ])('rejects row %i col %i', (row, col) => {
    expect(isInBounds(row, col)).toBe(false);
    expect(cellToSquare(row, col)).toBeNull();
  });
});
