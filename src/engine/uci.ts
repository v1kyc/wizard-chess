import type { Move, PieceSymbol, Square } from '../chess';

const BEST_MOVE = /^bestmove ([a-h][1-8])([a-h][1-8])([qrbn])?(?:\s|$)/;

// "bestmove e2e4 ponder e7e5" -> { from: 'e2', to: 'e4' }. "bestmove (none)" and garbage throw.
export function parseBestMove(line: string): Move {
  const match = BEST_MOVE.exec(line);
  if (!match) throw new Error(`Unexpected engine reply: ${line}`);
  const [, from, to, promotion] = match;
  return {
    from: from as Square,
    to: to as Square,
    ...(promotion && { promotion: promotion as PieceSymbol }),
  };
}
