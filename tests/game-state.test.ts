import { describe, it, expect } from 'vitest';
import { GameState } from '../src/chess';

describe('GameState', () => {
  it('only selects pieces of the side to move', () => {
    const game = new GameState();
    expect(game.canSelect('e2')).toBe(true);
    expect(game.canSelect('e7')).toBe(false);
    expect(game.canSelect('e4')).toBe(false);
  });

  it('lists legal targets for e2', () => {
    expect(new GameState().legalTargets('e2').sort()).toEqual(['e3', 'e4']);
  });

  it('returns null and keeps the turn on an illegal move', () => {
    const game = new GameState();
    expect(game.move('e2', 'e5')).toBeNull();
    expect(game.turn()).toBe('w');
  });

  it('reports a capture', () => {
    const game = new GameState('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1');
    expect(game.move('e4', 'd5')).toMatchObject({ piece: 'p', captured: 'p', enPassant: false });
  });

  it.each(['g1', 'c1'] as const)('reports castling to %s', (to) => {
    const game = new GameState('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1');
    expect(game.move('e1', to)).toMatchObject({ piece: 'k', castling: true });
  });

  it('reports en passant', () => {
    const game = new GameState('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');
    expect(game.move('e5', 'd6')).toMatchObject({ captured: 'p', enPassant: true });
  });

  it('promotes to a queen and reports check', () => {
    const game = new GameState('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
    expect(game.legalTargets('a7')).toEqual(['a8']);
    expect(game.move('a7', 'a8')).toMatchObject({ promotion: true, check: true });
    expect(game.board()[0][0]?.type).toBe('q');
    expect(game.status()).toBe('check');
  });

  it.each(['q', 'r', 'b', 'n'] as const)('promotes to the requested piece: %s', (piece) => {
    const game = new GameState('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
    game.move('a7', 'a8', piece);
    expect(game.board()[0][0]?.type).toBe(piece);
  });

  it.each(['k', 'p'] as const)('falls back to a queen for promotion piece %s', (piece) => {
    const game = new GameState('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
    game.move('a7', 'a8', piece);
    expect(game.board()[0][0]?.type).toBe('q');
  });

  it('gives a FEN that loads back into the same position', () => {
    const game = new GameState();
    game.move('e2', 'e4');
    expect(new GameState(game.fen()).fen()).toBe(game.fen());
    expect(game.fen().split(' ')[1]).toBe('b');
  });

  it.each([
    ['checkmate', 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3'],
    ['stalemate', '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'],
    ['draw', '4k3/8/8/8/8/8/8/4K3 w - - 0 1'],
  ])('reports %s', (status, fen) => {
    expect(new GameState(fen).status()).toBe(status);
  });

  it('resets to the starting position', () => {
    const game = new GameState();
    game.move('e2', 'e4');
    game.reset();
    expect(game.turn()).toBe('w');
    expect(game.status()).toBe('playing');
    expect(game.canSelect('e2')).toBe(true);
  });
});
