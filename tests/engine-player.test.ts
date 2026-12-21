import { describe, it, expect } from 'vitest';
import { GameState, Match } from '../src/chess';
import { EnginePlayer, type SearchEngine } from '../src/engine/engine-player';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

class FakeEngine implements SearchEngine {
  asked: { fen: string; ms?: number }[] = [];
  stops = 0;
  constructor(private replies: (string | Error)[]) {}
  bestMove(fen: string, ms?: number): Promise<string> {
    this.asked.push({ fen, ms });
    const reply = this.replies.shift() ?? 'bestmove (none)';
    return reply instanceof Error ? Promise.reject(reply) : Promise.resolve(reply);
  }
  stop(): void {
    this.stops++;
  }
}

describe('EnginePlayer', () => {
  it('asks the engine for the current position and returns its move', async () => {
    const engine = new FakeEngine(['bestmove e2e4 ponder e7e5']);
    const state = new GameState();
    const move = await new EnginePlayer(engine, 300).nextMove(state);
    expect(move).toEqual({ from: 'e2', to: 'e4' });
    expect(engine.asked).toEqual([{ fen: state.fen(), ms: 300 }]);
  });

  it('leaves the think time to the engine when none is given', async () => {
    const engine = new FakeEngine(['bestmove e2e4']);
    await new EnginePlayer(engine).nextMove(new GameState());
    expect(engine.asked[0].ms).toBeUndefined();
  });

  it('stops the engine on cancel', () => {
    const engine = new FakeEngine([]);
    new EnginePlayer(engine).cancel();
    expect(engine.stops).toBe(1);
  });

  it('rejects when the engine fails or has no move', async () => {
    await expect(
      new EnginePlayer(new FakeEngine([new Error('boom')])).nextMove(new GameState()),
    ).rejects.toThrow('boom');
    await expect(
      new EnginePlayer(new FakeEngine(['bestmove (none)'])).nextMove(new GameState()),
    ).rejects.toThrow();
  });

  it("plays fool's mate to checkmate through a Match", async () => {
    const white = new EnginePlayer(new FakeEngine(['bestmove f2f3', 'bestmove g2g4']));
    const black = new EnginePlayer(new FakeEngine(['bestmove e7e5', 'bestmove d8h4']));
    const ends: string[] = [];
    const errors: unknown[] = [];
    new Match(white, black, {
      onEnd: (status) => ends.push(status),
      onError: (error) => errors.push(error),
    }).start();
    await flush();
    expect(errors).toEqual([]);
    expect(ends).toEqual(['checkmate']);
  });

  it('reports an error through the Match when the engine reply is unusable', async () => {
    const errors: unknown[] = [];
    new Match(
      new EnginePlayer(new FakeEngine(['bestmove (none)'])),
      new EnginePlayer(new FakeEngine([])),
      {
        onError: (error) => errors.push(error),
      },
    ).start();
    await flush();
    expect(errors).toHaveLength(1);
  });
});
