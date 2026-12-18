import type { Square } from 'chess.js';
const files = 'abcdefgh';
export const squareNum = files.length;

export const squares = Array.from({ length: squareNum ** 2 }, (_, i) =>
  cellToSquare(Math.floor(i / squareNum), i % squareNum)!,
);

export function isLightSquare(square: Square): boolean {
  const { row, col } = squareToCell(square);
  return (row + col) % 2 === 0;
}

export function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row < squareNum && col >= 0 && col < squareNum;
}

export function squareToCell(square: Square) {
  return { row: squareNum - Number(square[1]), col: files.indexOf(square[0]) };
}

export function cellToSquare(row: number, col: number): Square | null {
  if (!isInBounds(row, col)) return null;
  return (files[col] + (squareNum - row)) as Square;
}
