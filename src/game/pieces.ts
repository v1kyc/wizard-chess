import Phaser from "phaser";
import { config } from "../config";
import type { Color, PieceSymbol } from "../chess";

type Slot = { x: number; y: number; width: number; height: number };

export function createPiece(
  scene: Phaser.Scene,
  piece: { color: Color; type: PieceSymbol },
  slot: Slot,
): Phaser.GameObjects.Container {
  const { lightSquare, darkSquare } = config.board;
  const { radius, border, fontSize } = config.placeholder;
  const color = piece.color === "w" ? lightSquare : darkSquare;
  const contrast = color ^ lightSquare ^ darkSquare;
  const circle = scene.add
    .circle(0, 0, slot.width * radius, color)
    .setStrokeStyle(slot.width * border, contrast);
  const label = scene.add
    .text(0, 0, piece.type.toUpperCase(), {
      color: Phaser.Display.Color.IntegerToColor(contrast).rgba,
      font: `bold ${slot.height * fontSize}px Arial`,
    })
    .setOrigin(0.5);
  return scene.add.container(slot.x, slot.y, [circle, label]);
}
