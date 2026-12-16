import Phaser from "phaser";
import { config } from "../../config";
import { GameState, squareNum, type Square } from "../../chess";
import { squareToXY, xyToSquare } from "../board";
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
    const { squareSize, bgColor, lightSquare, darkSquare } = config.board;
    this.cameras.main.setBackgroundColor(bgColor);

    for (let row = 0; row < squareNum; row++) {
      for (let col = 0; col < squareNum; col++) {
        const x = col * squareSize;
        const y = row * squareSize;
        const color = (row + col) % 2 === 0 ? lightSquare : darkSquare;
        this.add.rectangle(x, y, squareSize, squareSize, color).setOrigin(0);
      }
    }
    this.pieces = this.add.container();
    this.hints = this.add.graphics();
    this.hints.alpha = 0.7;
    const centre = (squareNum * squareSize) / 2;
    this.statusText = this.add
      .text(centre, centre, "", {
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

    for (let row = 0; row < chessBoard.length; row++) {
      for (let col = 0; col < chessBoard[row].length; col++) {
        const x = col * squareSize + squareSize / 2;
        const y = row * squareSize + squareSize / 2;
        const piece = chessBoard[row][col];
        const color = piece?.color === "w" ? lightSquare : darkSquare;
        const contrast = color ^ lightSquare ^ darkSquare;

        if (piece) {
          const circle = this.add
            .circle(x, y, squareSize * 0.3, color)
            .setStrokeStyle(squareSize * 0.04, contrast);
          const label = this.add
            .text(x, y, piece?.type.toUpperCase(), {
              color: `${Phaser.Display.Color.IntegerToColor(contrast).rgba}`,
              font: "bold 2.5rem Arial",
            })
            .setOrigin(0.5);
          this.pieces.add([circle, label]);
        }
      }
    }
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
