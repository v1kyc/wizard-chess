import type { Square } from "chess.js";
import { config } from "../config";

const { squareSize, squareNum } = config.board;

export function squareToXY(square: Square) {
  const col = "abcdefgh".indexOf(square[0]);
  const row = squareNum - Number(square[1]);
  return {
    x: col * squareSize + squareSize / 2,
    y: row * squareSize + squareSize / 2,
  };
}

export function xyToSquare(x: number, y: number): Square | null {
  const col = Math.floor(x / squareSize);
  const row = Math.floor(y / squareSize);
  if (col < 0 || col >= squareNum || row < 0 || row >= squareNum) return null;

  return ("abcdefgh"[col] + (squareNum - row)) as Square;
}
