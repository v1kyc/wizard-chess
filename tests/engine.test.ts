import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const sent: string[] = [];

// Stands in for the Stockfish worker. Replies come in later ticks, like real worker messages.
class FakeWorker {
  onmessage: ((e: { data: string }) => void) | null = null;
  onerror: ((e: { message: string }) => void) | null = null;
  private goCount = 0;
  terminate(): void {}
  postMessage(command: string): void {
    sent.push(command);
    if (command === 'uci') this.emit('uciok');
    else if (command === 'isready') this.emit('readyok');
    else if (command.startsWith('go ')) this.emit(`bestmove m${++this.goCount}`);
  }
  private emit(line: string): void {
    setTimeout(() => this.onmessage?.({ data: line }), 0);
  }
}

class BrokenWorker {
  onmessage: unknown = null;
  onerror: ((e: { message: string }) => void) | null = null;
  constructor() {
    setTimeout(() => this.onerror?.({ message: 'not found' }), 0);
  }
  postMessage(): void {}
  terminate(): void {}
}

// Loads fine but never answers a search.
class HungWorker extends FakeWorker {
  override postMessage(command: string): void {
    if (!command.startsWith('go ')) super.postMessage(command);
  }
}

// Loads fine, then crashes on the first search.
class DyingWorker extends FakeWorker {
  override postMessage(command: string): void {
    if (command.startsWith('go ')) setTimeout(() => this.onerror?.({ message: 'crashed' }), 0);
    else super.postMessage(command);
  }
}

async function freshEngine(worker: unknown) {
  vi.resetModules();
  vi.stubGlobal('Worker', worker);
  const { Engine } = await import('../src/engine/engine');
  return Engine.get();
}

beforeEach(() => {
  sent.length = 0;
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('Engine', () => {
  it('is a singleton', async () => {
    const engine = await freshEngine(FakeWorker);
    const { Engine } = await import('../src/engine/engine');
    expect(Engine.get()).toBe(engine);
  });

  it('gives each search its own answer when two overlap', async () => {
    const engine = await freshEngine(FakeWorker);
    const [first, second] = await Promise.all([
      engine.bestMove('fen a', 10),
      engine.bestMove('fen b', 10),
    ]);
    expect([first, second]).toEqual(['bestmove m1', 'bestmove m2']);
  });

  it('sends the position and the stored think time, and the skill level', async () => {
    const engine = await freshEngine(FakeWorker);
    await engine.setLevel(3, 123);
    await engine.bestMove('some fen');
    expect(sent).toContain('setoption name Skill Level value 3');
    expect(sent).toContain('position fen some fen');
    expect(sent).toContain('go movetime 123');
  });

  it('lets a call override the stored think time', async () => {
    const engine = await freshEngine(FakeWorker);
    await engine.setLevel(3, 123);
    await engine.bestMove('some fen', 7);
    expect(sent).toContain('go movetime 7');
  });

  it('sets the level before a search that was asked for right after it', async () => {
    const engine = await freshEngine(FakeWorker);
    await Promise.all([engine.newGame(), engine.setLevel(3, 123), engine.bestMove('some fen')]);
    expect(sent.indexOf('setoption name Skill Level value 3')).toBeLessThan(
      sent.indexOf('position fen some fen'),
    );
    expect(sent).toContain('go movetime 123');
  });

  it('holds a new game and a new level until the running search is done', async () => {
    const engine = await freshEngine(FakeWorker);
    await Promise.all([engine.bestMove('some fen'), engine.newGame(), engine.setLevel(3, 123)]);
    const go = sent.indexOf('go movetime 500');
    expect(go).toBeGreaterThan(-1);
    expect(sent.indexOf('ucinewgame')).toBeGreaterThan(go);
    expect(sent.indexOf('setoption name Skill Level value 3')).toBeGreaterThan(go);
  });

  it('rejects the running search when the worker dies', async () => {
    const engine = await freshEngine(DyingWorker);
    await expect(engine.bestMove('some fen')).rejects.toThrow('crashed');
  });

  it('gives up on a search that gets no answer for 30 seconds', async () => {
    vi.useFakeTimers();
    const engine = await freshEngine(HungWorker);
    const result = expect(engine.bestMove('some fen')).rejects.toThrow('timed out');
    await vi.advanceTimersByTimeAsync(31_000); // startup takes a few ms first
    await result;
  });

  it('hands out a fresh engine after the old one dies', async () => {
    const dead = await freshEngine(DyingWorker);
    await expect(dead.bestMove('some fen')).rejects.toThrow('crashed');
    await expect(dead.bestMove('some fen')).rejects.toThrow('crashed');

    vi.stubGlobal('Worker', FakeWorker);
    const { Engine } = await import('../src/engine/engine');
    const next = Engine.get();
    expect(next).not.toBe(dead);
    expect(await next.bestMove('some fen')).toMatch(/^bestmove/);
  });

  it('rejects instead of hanging when the worker fails to load', async () => {
    const engine = await freshEngine(BrokenWorker);
    await expect(engine.bestMove('some fen')).rejects.toThrow('Engine worker failed');
  });
});
