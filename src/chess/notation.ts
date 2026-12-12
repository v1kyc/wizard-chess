import type { Square } from "chess.js";
import { config } from "../config";

const { squareNum } = config.board;
const files = "abcdefgh";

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
