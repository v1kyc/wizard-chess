import type { GameState } from '../game-state';
import type { Move, Player } from '../match';

export class HumanPlayer implements Player {
  private pending: ((move: Move) => void) | null = null;

  nextMove(_state: GameState): Promise<Move> {
    return new Promise((resolve) => {
      this.pending = resolve;
    });
  }

  submit(move: Move): boolean {
    if (!this.pending) return false;
    const resolve = this.pending;
    this.pending = null;
    resolve(move);
    return true;
  }

  cancel(): void {
    this.pending = null;
  }
}
