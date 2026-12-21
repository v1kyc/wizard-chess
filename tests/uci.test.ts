import { describe, it, expect } from 'vitest';
import { parseBestMove } from '../src/engine/uci';

describe('parseBestMove', () => {
  it('reads the move and ignores the ponder part', () => {
    expect(parseBestMove('bestmove e2e4 ponder e7e5')).toEqual({ from: 'e2', to: 'e4' });
  });

  it('reads a move with no ponder part', () => {
    expect(parseBestMove('bestmove g1f3')).toEqual({ from: 'g1', to: 'f3' });
  });

  it('reads the promotion piece', () => {
    expect(parseBestMove('bestmove e7e8q')).toEqual({ from: 'e7', to: 'e8', promotion: 'q' });
    expect(parseBestMove('bestmove a2a1n ponder h8g8')).toEqual({
      from: 'a2',
      to: 'a1',
      promotion: 'n',
    });
  });

  it.each(['bestmove (none)', 'info depth 5', 'bestmove', 'bestmove e2', 'bestmove e2e9', ''])(
    'rejects %j',
    (line) => {
      expect(() => parseBestMove(line)).toThrow();
    },
  );
});
