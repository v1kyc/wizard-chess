export const config = {
  board: {
    squareSize: 128,
  },
  sprite: {
    frameSize: 256,
  },
  animation: {
    names: ['idle', 'move', 'attack', 'shatter'],
  },
  ai: {
    levels: 5,
  },
  locale: {
    default: 'en',
  },
} as const

export type Config = typeof config