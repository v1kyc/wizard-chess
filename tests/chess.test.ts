import { describe, it, expect } from 'vitest'
import { Chess } from 'chess.js'

describe('chess.js sanity', () => {
  it('new Chess() has 20 legal moves', () => {
    const chess = new Chess()
    const moves = chess.moves()
    expect(moves).toHaveLength(20)
  })
})