import type { GameState, Move, Player } from '../chess';
import { parseBestMove } from './uci';

// The part of Engine that EnginePlayer needs, so tests can pass a fake (Engine itself needs a Worker).
export interface SearchEngine {
  bestMove(fen: string, ms?: number): Promise<string>;
  stop(): void;
}

export class EnginePlayer implements Player {
  constructor(
    private engine: SearchEngine,
    private ms?: number,
  ) {}

  async nextMove(state: GameState): Promise<Move> {
    return parseBestMove(await this.engine.bestMove(state.fen(), this.ms));
  }

  cancel(): void {
    this.engine.stop();
  }
}
