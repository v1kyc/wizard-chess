export const config = {
  board: {
    squareSize: 128,
    bgColor: "#2d2d2d",
    lightSquare: 0xefefef,
    darkSquare: 0x090909,
    hint: 0x666666,
  },
  placeholder: {
    radius: 0.3,
    border: 0.04,
    hintRadius: 0.2,
    fontSize: 0.3125,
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
