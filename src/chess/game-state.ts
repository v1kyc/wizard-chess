import { Chess, type PieceSymbol, type Square } from 'chess.js';

export type GameStatus = 'playing' | 'check' | 'checkmate' | 'stalemate' | 'draw';

export interface MoveResult {
  from: Square;
  to: Square;
  piece: PieceSymbol;
  captured?: PieceSymbol;
  castling: boolean;
  enPassant: boolean;
  promotion: boolean;
  check: boolean;
}

export class GameState {
  private chess = new Chess();

  constructor(fen?: string) {
    this.reset(fen);
  }

  board() {
    return this.chess.board();
  }

  turn() {
    return this.chess.turn();
  }

  fen(): string {
    return this.chess.fen();
  }

  legalTargets(square: Square): Square[] {
    const moves = this.chess.moves({ square, verbose: true });
    return [...new Set(moves.map((move) => move.to))];
  }

  canSelect(square: Square): boolean {
    return this.chess.get(square)?.color === this.chess.turn();
  }

  // A promotion piece other than q, r, b or n (or none) falls back to a queen.
  move(from: Square, to: Square, promotion?: PieceSymbol): MoveResult | null {
    if (!this.legalTargets(from).includes(to)) return null;
    const piece = promotion && 'qrbn'.includes(promotion) ? promotion : 'q';
    const move = this.chess.move({ from, to, promotion: piece });
    return {
      from,
      to,
      piece: move.piece,
      captured: move.captured,
      castling: move.isKingsideCastle() || move.isQueensideCastle(),
      enPassant: move.isEnPassant(),
      promotion: move.isPromotion(),
      check: this.chess.inCheck(),
    };
  }

  status(): GameStatus {
    if (this.chess.isCheckmate()) return 'checkmate';
    if (this.chess.isStalemate()) return 'stalemate';
    if (this.chess.isDraw()) return 'draw';
    return this.chess.inCheck() ? 'check' : 'playing';
  }

  isOver(): boolean {
    return this.status() !== 'check' && this.status() !== 'playing';
  }

  reset(fen?: string): void {
    if (fen) this.chess.load(fen);
    else this.chess.reset();
  }
}
