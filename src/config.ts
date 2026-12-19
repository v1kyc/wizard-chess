export const config = {
  board: {
    bgColour: '#2d2d2d',
    squares: {
      size: 128,
      light: 0xefefef,
      dark: 0x090909,
    },
    hints: {
      colour: 0x777777,
      alpha: 0.7,
      border: 6,
    },
  },
  placeholder: {
    radius: 0.3,
    border: 0.04,
    fontSize: 0.3125,
  },
  sprite: {
    frameSize: 256,
  },
  animations: {
    move: {
      name: 'move',
      duration: 250,
    },
  },
  ai: {
    levels: 5,
  },
  locale: {
    default: 'en',
  },
} as const;

export type Config = typeof config;
