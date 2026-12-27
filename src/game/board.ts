import { cellToSquare, squareNum, squareToCell, type Square } from '../chess';
import { config } from '../config';

const squareSize = config.board.squares.size;

export function squareToXY(square: Square) {
  const { row, col } = squareToCell(square);
  return {
    x: col * squareSize + squareSize / 2,
    y: row * squareSize + squareSize / 2,
  };
}

export function squareCorners(square: Square) {
  const { x, y } = squareToXY(square);
  const half = squareSize / 2;
  return [
    { x: x - half, y: y - half },
    { x: x + half, y: y - half },
    { x: x + half, y: y + half },
    { x: x - half, y: y + half },
  ];
}

export type Slot = ReturnType<typeof pieceSlot>;

export function pieceSlot(square: Square) {
  return { ...squareToXY(square), width: squareSize, height: squareSize };
}

export function boardSize() {
  const size = squareNum * squareSize;
  return { width: size, height: size };
}

export function boardCentre() {
  const { width, height } = boardSize();
  return { x: width / 2, y: height / 2 };
}

/** File letter on the bottom row, rank number on the left column; a1 gets both. */
export function rimLabel(square: Square): string {
  const { x, y } = squareToXY(square);
  const file = y > boardSize().height - squareSize ? square[0].toUpperCase() : '';
  const rank = x < squareSize ? square[1] : '';
  return file + rank;
}

export function xyToSquare(x: number, y: number): Square | null {
  return cellToSquare(Math.floor(y / squareSize), Math.floor(x / squareSize));
}
