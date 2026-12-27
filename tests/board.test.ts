import { describe, it, expect } from 'vitest';
import { boardCentre, boardSize, createBoard } from '../src/game/board';

const { pieceSlot, squareCorners, squareToXY, xyToSquare, rimLabel } = createBoard('w');

describe('board pixels', () => {
  it('squareCorners lists the four corners in drawing order', () => {
    expect(squareCorners('a8')).toEqual([
      { x: 0, y: 0 },
      { x: 128, y: 0 },
      { x: 128, y: 128 },
      { x: 0, y: 128 },
    ]);
    expect(squareCorners('h1')[2]).toEqual({ x: 1024, y: 1024 });
  });

  it('centre of the corners maps back to the square', () => {
    for (const square of ['a1', 'h8', 'e4'] as const) {
      const corners = squareCorners(square);
      const x = corners.reduce((sum, c) => sum + c.x, 0) / corners.length;
      const y = corners.reduce((sum, c) => sum + c.y, 0) / corners.length;
      expect(xyToSquare(x, y)).toBe(square);
    }
  });

  it('pieceSlot is the square centre and a full square', () => {
    expect(pieceSlot('a8')).toEqual({ x: 64, y: 64, width: 128, height: 128 });
  });

  it('boardSize and boardCentre cover the whole board', () => {
    expect(boardSize()).toEqual({ width: 1024, height: 1024 });
    expect(boardCentre()).toEqual({ x: 512, y: 512 });
  });

  it('maps corners and square centres to squares', () => {
    expect(xyToSquare(1, 1)).toBe('a8');
    expect(xyToSquare(1023, 1023)).toBe('h1');
    expect(xyToSquare(1023, 1)).toBe('h8');
    expect(xyToSquare(1, 1023)).toBe('a1');
  });

  it('labels only the bottom row and the left column', () => {
    expect(['a1', 'h1', 'a8', 'e4'].map((s) => rimLabel(s as 'a1'))).toEqual(['A1', 'H', '8', '']);
  });

  it('returns null off the board', () => {
    expect(xyToSquare(-1, 0)).toBeNull();
    expect(xyToSquare(0, -1)).toBeNull();
    expect(xyToSquare(1024, 0)).toBeNull();
    expect(xyToSquare(0, 1024)).toBeNull();
  });

  it('squareToXY is the centre of the square and round-trips', () => {
    expect(squareToXY('a8')).toEqual({ x: 64, y: 64 });
    expect(squareToXY('h1')).toEqual({ x: 960, y: 960 });
    const { x, y } = squareToXY('e4');
    expect(xyToSquare(x, y)).toBe('e4');
  });
});

describe('board flipped for black', () => {
  const black = createBoard('b');

  it('puts h8 bottom left and a1 top right', () => {
    expect(black.squareToXY('h8')).toEqual({ x: 64, y: 960 });
    expect(black.squareToXY('a1')).toEqual({ x: 960, y: 64 });
  });

  it('round-trips pixels and squares', () => {
    for (const square of ['a1', 'h8', 'e4'] as const) {
      const { x, y } = black.squareToXY(square);
      expect(black.xyToSquare(x, y)).toBe(square);
    }
    expect(black.xyToSquare(-1, 0)).toBeNull();
    expect(black.xyToSquare(0, 1024)).toBeNull();
  });

  it('labels the new bottom row and left column', () => {
    expect((['h8', 'a8', 'h1', 'a1'] as const).map(black.rimLabel)).toEqual(['H8', 'A', '1', '']);
  });
});
