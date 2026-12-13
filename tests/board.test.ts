import { describe, it, expect } from 'vitest'
import { squareToXY, xyToSquare } from '../src/game/board'

describe('board pixels', () => {
  it('maps corners and square centres to squares', () => {
    expect(xyToSquare(1, 1)).toBe('a8')
    expect(xyToSquare(1023, 1023)).toBe('h1')
    expect(xyToSquare(1023, 1)).toBe('h8')
    expect(xyToSquare(1, 1023)).toBe('a1')
  })

  it('returns null off the board', () => {
    expect(xyToSquare(-1, 0)).toBeNull()
    expect(xyToSquare(0, -1)).toBeNull()
    expect(xyToSquare(1024, 0)).toBeNull()
    expect(xyToSquare(0, 1024)).toBeNull()
  })

  it('squareToXY is the centre of the square and round-trips', () => {
    expect(squareToXY('a8')).toEqual({ x: 64, y: 64 })
    expect(squareToXY('h1')).toEqual({ x: 960, y: 960 })
    const { x, y } = squareToXY('e4')
    expect(xyToSquare(x, y)).toBe('e4')
  })
})
