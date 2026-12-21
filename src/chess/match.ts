import { GameState, type MoveResult, type GameStatus } from './game-state';
import { type PieceSymbol, type Square } from 'chess.js';
export type Move = { from: Square; to: Square; promotion?: PieceSymbol };

export interface Player {
  nextMove(state: GameState): Promise<Move>;
  cancel?(): void;
}

export interface MatchEvents {
  onMove?(result: MoveResult): void | Promise<void>;
  onEnd?(status: GameStatus): void;
  onError?(error: unknown): void;
}

export class Match {
  constructor(
    private white: Player,
    private black: Player,
    private events?: MatchEvents,
    public readonly state = new GameState(),
  ) {}
  private running = false;
  private runsCount = 0;
  start(): void {
    if (this.running) return;
    this.running = true;

    if (this.state.isOver()) {
      this.events?.onEnd?.(this.state.status());
      return;
    }
    void this.loop();
  }
  stop(): void {
    this.white.cancel?.();
    this.black.cancel?.();
    this.running = false;
    this.runsCount++;
  }
  private async loop() {
    let tries = 0;
    const numOfSeenRuns = this.runsCount;
    while (!this.state.isOver()) {
      const player = this.state.turn() === 'w' ? this.white : this.black;
      let move: Move;
      try {
        move = await player.nextMove(this.state);
        if (numOfSeenRuns !== this.runsCount) return;
      } catch (error) {
        if (numOfSeenRuns !== this.runsCount) return;
        this.events?.onError?.(error);
        return;
      }
      const result = this.state.move(move.from, move.to, move.promotion);
      if (!result) {
        tries++;
        if (tries === 3) {
          this.events?.onError?.('3 Illegal moves made in a row');
          return;
        }
        continue;
      }
      tries = 0;
      try {
        await this.events?.onMove?.(result);
      } catch (error) {
        if (numOfSeenRuns !== this.runsCount) return;
        this.events?.onError?.(error);
        return;
      }
      if (numOfSeenRuns !== this.runsCount) return;
    }
    this.events?.onEnd?.(this.state.status());
  }
}
