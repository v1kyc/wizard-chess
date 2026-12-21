import { describe, it, expect } from 'vitest';
import { GameState, HumanPlayer, Match, type Move, type Player, type Square } from '../src/chess';
import type { MatchEvents } from '../src/chess/match';

const mv = (from: Square, to: Square): Move => ({ from, to });
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

const MATED_FEN = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';

class ScriptedPlayer implements Player {
  asked = 0;
  constructor(
    private moves: Move[],
    private color: string,
    private log: string[] = [],
  ) {}
  nextMove(): Promise<Move> {
    this.log.push(this.color);
    return Promise.resolve(this.moves[this.asked++]);
  }
}

// Answers only when the test says so, like an engine that replies late.
class LatePlayer implements Player {
  resolve: ((move: Move) => void) | null = null;
  nextMove(): Promise<Move> {
    return new Promise((resolve) => {
      this.resolve = resolve;
    });
  }
}

function setup(white: Player, black: Player, overrides: MatchEvents = {}, fen?: string) {
  const seen = { moves: 0, ends: [] as string[], errors: [] as unknown[] };
  const match = new Match(
    white,
    black,
    {
      onMove: (result) => {
        seen.moves++;
        return overrides.onMove?.(result);
      },
      onEnd: (status) => seen.ends.push(status),
      onError: (error) => seen.errors.push(error),
    },
    new GameState(fen),
  );
  return { match, seen };
}

describe('Match', () => {
  it("plays fool's mate to checkmate", async () => {
    const white = new ScriptedPlayer([mv('f2', 'f3'), mv('g2', 'g4')], 'w');
    const black = new ScriptedPlayer([mv('e7', 'e5'), mv('d8', 'h4')], 'b');
    const { match, seen } = setup(white, black);
    match.start();
    await flush();
    expect(seen.moves).toBe(4);
    expect(seen.ends).toEqual(['checkmate']);
    expect(seen.errors).toEqual([]);
  });

  it('asks white and black in turn', async () => {
    const log: string[] = [];
    const white = new ScriptedPlayer([mv('f2', 'f3'), mv('g2', 'g4')], 'w', log);
    const black = new ScriptedPlayer([mv('e7', 'e5'), mv('d8', 'h4')], 'b', log);
    const { match } = setup(white, black);
    match.start();
    await flush();
    expect(log).toEqual(['w', 'b', 'w', 'b']);
  });

  it('asks the same player again after an illegal move', async () => {
    const white = new ScriptedPlayer([mv('e2', 'e5'), mv('e2', 'e4')], 'w');
    const black = new ScriptedPlayer([], 'b');
    const { match, seen } = setup(white, black, { onMove: () => match.stop() });
    match.start();
    await flush();
    expect(white.asked).toBe(2);
    expect(black.asked).toBe(0);
    expect(seen.moves).toBe(1);
    expect(seen.errors).toEqual([]);
  });

  it('reports an error after three illegal moves in a row', async () => {
    const white = new ScriptedPlayer([mv('e2', 'e5'), mv('e2', 'e5'), mv('e2', 'e5')], 'w');
    const { match, seen } = setup(white, new ScriptedPlayer([], 'b'));
    match.start();
    await flush();
    expect(white.asked).toBe(3);
    expect(seen.errors).toHaveLength(1);
    expect(seen.moves).toBe(0);
    expect(seen.ends).toEqual([]);
  });

  it('waits for onMove before asking the next player', async () => {
    const white = new ScriptedPlayer([mv('e2', 'e4')], 'w');
    const black = new ScriptedPlayer([mv('e7', 'e5')], 'b');
    let finish!: () => void;
    const gate = new Promise<void>((resolve) => (finish = resolve));
    const { match, seen } = setup(white, black, {
      onMove: () => (seen.moves === 1 ? gate : match.stop()),
    });
    match.start();
    await flush();
    expect(seen.moves).toBe(1);
    expect(black.asked).toBe(0);
    finish();
    await flush();
    expect(black.asked).toBe(1);
    match.stop();
  });

  it('ignores a reply that arrives after stop()', async () => {
    const white = new LatePlayer();
    const { match, seen } = setup(white, new ScriptedPlayer([], 'b'));
    match.start();
    await flush();
    match.stop();
    white.resolve?.(mv('e2', 'e4'));
    await flush();
    expect(seen.moves).toBe(0);
    expect(match.state.turn()).toBe('w');
  });

  it('ends at once when the game is already over', async () => {
    const white = new ScriptedPlayer([], 'w');
    const black = new ScriptedPlayer([], 'b');
    const { match, seen } = setup(white, black, {}, MATED_FEN);
    match.start();
    await flush();
    expect(seen.ends).toEqual(['checkmate']);
    expect(white.asked + black.asked).toBe(0);
  });

  it('passes the promotion piece from the move to the game', async () => {
    const white = new ScriptedPlayer([{ from: 'a7', to: 'a8', promotion: 'n' }], 'w');
    const { match, seen } = setup(
      white,
      new ScriptedPlayer([], 'b'),
      {
        onMove: () => match.stop(),
      },
      '4k3/P7/8/8/8/8/8/4K3 w - - 0 1',
    );
    match.start();
    await flush();
    expect(seen.moves).toBe(1);
    expect(match.state.board()[0][0]?.type).toBe('n');
  });

  it('reports an error, not an end, when nextMove rejects', async () => {
    const broken: Player = { nextMove: () => Promise.reject(new Error('boom')) };
    const { match, seen } = setup(broken, new ScriptedPlayer([], 'b'));
    match.start();
    await flush();
    expect(seen.errors).toHaveLength(1);
    expect(seen.ends).toEqual([]);
  });

  it('reports an error, not an end, when onMove throws', async () => {
    const white = new ScriptedPlayer([mv('e2', 'e4')], 'w');
    const { match, seen } = setup(white, new ScriptedPlayer([], 'b'), {
      onMove: () => Promise.reject(new Error('boom')),
    });
    match.start();
    await flush();
    expect(seen.errors).toHaveLength(1);
    expect(seen.ends).toEqual([]);
  });
});

describe('HumanPlayer', () => {
  it('submit returns false with nothing pending', () => {
    expect(new HumanPlayer().submit(mv('e2', 'e4'))).toBe(false);
  });

  it('submit resolves the pending request', async () => {
    const human = new HumanPlayer();
    const request = human.nextMove(new GameState());
    expect(human.submit(mv('e2', 'e4'))).toBe(true);
    await expect(request).resolves.toEqual(mv('e2', 'e4'));
    expect(human.submit(mv('e2', 'e4'))).toBe(false);
  });

  it('cancel drops the pending request', () => {
    const human = new HumanPlayer();
    void human.nextMove(new GameState());
    human.cancel();
    expect(human.submit(mv('e2', 'e4'))).toBe(false);
  });
});
