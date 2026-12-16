import Phaser from "phaser";
import { config } from "../../config";
import { GameState, isLightSquare, squares, type Square } from "../../chess";
import { boardCentre, squareCorners, squareToXY, xyToSquare } from "../board";
import { t, loadLocale } from "../../lib/i18n";

export class BoardScene extends Phaser.Scene {
  gameState!: GameState;
  pieces!: Phaser.GameObjects.Container;
  hints!: Phaser.GameObjects.Graphics;
  selected: Square | null = null;

  locale!: ReturnType<typeof loadLocale>;
  statusText!: Phaser.GameObjects.Text;

  constructor() {
    super("BoardScene");
  }

  create(): void {
    this.gameState = new GameState();
    this.selected = null;

    this.locale = loadLocale(config.locale.default);

    // BOARD
    const { bgColor, lightSquare, darkSquare } = config.board;
    this.cameras.main.setBackgroundColor(bgColor);

    const board = this.add.graphics();
    squares.forEach((square) => {
      board.fillStyle(isLightSquare(square) ? lightSquare : darkSquare);
      board.fillPoints(squareCorners(square) as Phaser.Math.Vector2[], true);
    });
    this.pieces = this.add.container();
    this.hints = this.add.graphics();
    this.hints.alpha = 0.7;
    const centre = boardCentre();
    this.statusText = this.add
      .text(centre.x, centre.y, "", {
        font: "bold 5rem Arial",
        color: Phaser.Display.Color.IntegerToColor(lightSquare).rgba,
        stroke: Phaser.Display.Color.IntegerToColor(darkSquare).rgba,
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setVisible(false);
    this.drawPieces();
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (this.gameState.isOver()) return;
      const square = xyToSquare(pointer.worldX, pointer.worldY);
      if (!square) return;
      const from = this.selected;

      if (from && this.gameState.move(from, square)) {
        this.setSelected(null);
        this.drawPieces();
        this.drawStatus();
      } else if (square !== from && this.gameState.canSelect(square)) {
        this.setSelected(square);
      } else {
        this.setSelected(null);
      }
    });
  }
  setSelected(square: Square | null): void {
    this.selected = square;
    this.hints.clear();
    this.drawHints();
  }
  drawPieces(): void {
    // FIGURES
    const chessBoard = this.gameState.board();
    const { squareSize, lightSquare, darkSquare } = config.board;
    this.pieces.removeAll(true);

    chessBoard.flat().forEach((piece) => {
      if (!piece) return;
      const { x, y } = squareToXY(piece.square);
      const color = piece.color === "w" ? lightSquare : darkSquare;
      const contrast = color ^ lightSquare ^ darkSquare;
      const circle = this.add
        .circle(x, y, squareSize * 0.3, color)
        .setStrokeStyle(squareSize * 0.04, contrast);
      const label = this.add
        .text(x, y, piece.type.toUpperCase(), {
          color: `${Phaser.Display.Color.IntegerToColor(contrast).rgba}`,
          font: "bold 2.5rem Arial",
        })
        .setOrigin(0.5);
      this.pieces.add([circle, label]);
    });
  }
  drawHints(): void {
    if (!this.selected) return;
    const { squareSize, hint } = config.board;

    this.gameState.legalTargets(this.selected).forEach((square) => {
      const pos = squareToXY(square);
      this.hints.fillStyle(hint);
      this.hints.fillCircle(pos.x, pos.y, squareSize * 0.2);
    });
  }
  drawStatus(): void {
    const winner = this.gameState.turn() === "w" ? "black" : "white";
    this.statusText
      .setText(
        t(this.locale, this.gameState.status(), {
          winner: t(this.locale, winner),
        }),
      )
      .setVisible(this.gameState.isOver());
  }
}
