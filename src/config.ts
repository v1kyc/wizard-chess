export const config = {
  board: {
    bgColour: '#2d2d2d',
    squares: {
      size: 128,
      light: 0xefefef,
      dark: 0x090909,
    },
    labels: {
      fontSize: 0.18, // fraction of a square
      padding: 0.05,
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
  animations: {
    move: {
      duration: 250,
    },
  },
  ai: {
    levels: [
      { key: 'level.level1', skill: 0, ms: 100 },
      { key: 'level.level2', skill: 4, ms: 300 },
      { key: 'level.level3', skill: 10, ms: 400 },
      { key: 'level.level4', skill: 14, ms: 600 },
      { key: 'level.level5', skill: 20, ms: 750 },
    ],
  },
  locale: {
    default: 'en',
  },
} as const;

export type Config = typeof config;
