export const config = {
  board: {
    squareSize: 128,
    squareNum: 8,
    bgColor: "#2d2d2d",
    lightSquare: 0xefefef,
    darkSquare: 0x090909,
    hint: 0x666666,
  },
  sprite: {
    frameSize: 256,
  },
  animation: {
    names: ["idle", "move", "attack", "shatter"],
  },
  ai: {
    levels: 5,
  },
  locale: {
    default: "en",
  },
} as const;

export type Config = typeof config;
