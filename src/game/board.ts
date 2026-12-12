import { cellToSquare, squareToCell, type Square } from "../chess";
import { config } from "../config";

const { squareSize } = config.board;

export function squareToXY(square: Square) {
  const { row, col } = squareToCell(square);
  return {
    x: col * squareSize + squareSize / 2,
    y: row * squareSize + squareSize / 2,
  };
}

export function xyToSquare(x: number, y: number): Square | null {
  return cellToSquare(Math.floor(y / squareSize), Math.floor(x / squareSize));
}
