import { cellToSquare, squareNum, squareToCell, type Color, type Square } from '../chess';
import { config } from '../config';

const squareSize = config.board.squares.size;

/** Pixel geometry with `side` at the bottom of the board. */
export function createBoard(side: Color) {
  // the only place that knows about flipping; it is its own inverse
  const flip = (n: number) => (side === 'w' ? n : squareNum - 1 - n);

  function squareToXY(square: Square) {
    const { row, col } = squareToCell(square);
    return {
      x: flip(col) * squareSize + squareSize / 2,
      y: flip(row) * squareSize + squareSize / 2,
    };
  }

  function xyToSquare(x: number, y: number): Square | null {
    return cellToSquare(flip(Math.floor(y / squareSize)), flip(Math.floor(x / squareSize)));
  }

  function squareCorners(square: Square) {
    const { x, y } = squareToXY(square);
    const half = squareSize / 2;
    return [
      { x: x - half, y: y - half },
      { x: x + half, y: y - half },
      { x: x + half, y: y + half },
      { x: x - half, y: y + half },
    ];
  }

  function pieceSlot(square: Square) {
    return { ...squareToXY(square), width: squareSize, height: squareSize };
  }

  /** File letter on the bottom row, rank number on the left column; the corner gets both. */
  function rimLabel(square: Square): string {
    const { x, y } = squareToXY(square);
    const file = y > boardSize().height - squareSize ? square[0].toUpperCase() : '';
    const rank = x < squareSize ? square[1] : '';
    return file + rank;
  }

  return { squareToXY, xyToSquare, squareCorners, pieceSlot, rimLabel };
}

export type Slot = ReturnType<ReturnType<typeof createBoard>['pieceSlot']>;

export function boardSize() {
  const size = squareNum * squareSize;
  return { width: size, height: size };
}

export function boardCentre() {
  const { width, height } = boardSize();
  return { x: width / 2, y: height / 2 };
}
